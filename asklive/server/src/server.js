import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "node:http";
import { connectDatabase } from "./config/db.js";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import questionActionRoutes from "./routes/questionActionRoutes.js";
import pollRoutes, { pollActionRoutes } from "./routes/pollRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { setupSocketServer } from "./socket/index.js";

const app = express();
const server = http.createServer(app);
setupSocketServer(server);

const configuredOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: configuredOrigins.length > 0
    ? configuredOrigins
    : true,
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/events/:eventId/questions", questionRoutes);
app.use("/api/questions", questionActionRoutes);
app.use("/api/events/:eventId/polls", pollRoutes);
app.use("/api/polls", pollActionRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", (request, response) => {
  response.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use(errorHandler);

async function start() {
  await connectDatabase();

  const port = process.env.PORT || 5000;
  server.listen(port, () => {
    console.log(`AskLive server running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Unable to start AskLive:", error.message);
  process.exit(1);
});

