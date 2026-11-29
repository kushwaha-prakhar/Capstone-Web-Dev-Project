import { Server } from "socket.io";
import Event from "../models/Event.js";
import User from "../models/User.js";
import { verifyAccessToken } from "../utils/tokens.js";

let socketServer = null;

export function setupSocketServer(httpServer) {
  const configuredOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  socketServer = new Server(httpServer, {
    cors: {
      origin: configuredOrigins.length > 0
        ? configuredOrigins
        : true,
      methods: ["GET", "POST"],
    },
  });

  socketServer.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Authentication required"));
      }

      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (error) {
      if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
        return next(new Error("Expired or invalid access token"));
      }
      next(error);
    }
  });

  socketServer.on("connection", (socket) => {
    socket.on("event:join", async (eventId, acknowledge) => {
      try {
        if (typeof eventId !== "string") {
          throw new Error("Event ID is required");
        }

        const event = await Event.findById(eventId);
        if (!event) {
          throw new Error("Event not found");
        }

        const userId = socket.user._id.toString();
        const isHost = event.host.toString() === userId;
        const isParticipant = event.participants.some(
          (participantId) => participantId.toString() === userId,
        );
        if (socket.user.role !== "admin" && !isHost && !isParticipant) {
          throw new Error("You do not have access to this event");
        }

        await socket.join(`event:${eventId}`);
        if (typeof acknowledge === "function") {
          acknowledge({ ok: true });
        }
      } catch (error) {
        if (typeof acknowledge === "function") {
          acknowledge({ ok: false, error: error.message });
        }
      }
    });
  });

  return socketServer;
}

export function emitEvent(eventId, eventName, payload) {
  if (socketServer) {
    socketServer.to(`event:${eventId}`).emit(eventName, payload);
  }
}
