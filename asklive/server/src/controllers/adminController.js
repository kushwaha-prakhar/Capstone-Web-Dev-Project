import User from "../models/User.js";
import Event from "../models/Event.js";
import Question from "../models/Question.js";
import Poll from "../models/Poll.js";
import { serializeUser, serializeEvent } from "../utils/serializers.js";

export async function getUsers(request, response, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return response.json({ users: users.map(serializeUser) });
  } catch (error) {
    next(error);
  }
}

export async function getEvents(request, response, next) {
  try {
    const events = await Event.find()
      .populate("host", "name email role")
      .sort({ createdAt: -1 });
    return response.json({
      events: events.map((event) => serializeEvent(event, request.user)),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(request, response, next) {
  try {
    if (!["host", "audience", "admin"].includes(request.body?.role)) {
      return response.status(400).json({ error: "Role must be host, audience, or admin" });
    }
    const user = await User.findByIdAndUpdate(
      request.params.id,
      { role: request.body.role },
      { new: true, runValidators: true },
    );
    if (!user) {
      return response.status(404).json({ error: "User not found" });
    }
    return response.json({ user: serializeUser(user) });
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "User not found" });
    }
    next(error);
  }
}

export async function deleteEvent(request, response, next) {
  try {
    const event = await Event.findById(request.params.id);
    if (!event) {
      return response.status(404).json({ error: "Event not found" });
    }
    await Question.deleteMany({ event: event._id });
    await Poll.deleteMany({ event: event._id });
    await event.deleteOne();
    return response.json({ message: "Event deleted", id: event._id.toString() });
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "Event not found" });
    }
    next(error);
  }
}
