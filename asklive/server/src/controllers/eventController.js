import Event from "../models/Event.js";
import { generateUniqueEventCode } from "../utils/generateCode.js";
import { serializeEvent } from "../utils/serializers.js";
import { emitEvent } from "../socket/index.js";

export async function createEvent(request, response, next) {
  try {
    if (typeof request.body?.title !== "string") {
      return response.status(400).json({ error: "Event title is required" });
    }

    const title = request.body.title.trim();
    if (!title || title.length > 120) {
      return response.status(400).json({ error: "Event title must be between 1 and 120 characters" });
    }

    const code = await generateUniqueEventCode();
    let event = await Event.create({
      title,
      code,
      host: request.user._id,
      participants: [],
      isActive: true,
    });

    event = await Event.findById(event._id).populate("host", "name email role");

    return response.status(201).json({
      event: serializeEvent(event, request.user),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMine(request, response, next) {
  try {
    let events;

    if (request.user.role === "admin") {
      events = await Event.find().populate("host", "name email role").sort({ createdAt: -1 });
    } else if (request.user.role === "host") {
      events = await Event.find({ host: request.user._id })
        .populate("host", "name email role")
        .sort({ createdAt: -1 });
    } else {
      events = await Event.find({ participants: request.user._id })
        .populate("host", "name email role")
        .sort({ createdAt: -1 });
    }

    return response.json({
      events: events.map((event) => serializeEvent(event, request.user)),
    });
  } catch (error) {
    next(error);
  }
}

export async function joinEvent(request, response, next) {
  try {
    if (typeof request.body?.code !== "string") {
      return response.status(400).json({ error: "Event code is required" });
    }

    const code = request.body.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      return response.status(400).json({ error: "Event code must contain 6 letters or numbers" });
    }

    const event = await Event.findOneAndUpdate(
      { code, isActive: true },
      { $addToSet: { participants: request.user._id } },
      { new: true },
    ).populate("host", "name email role");

    if (!event) {
      const existingEvent = await Event.findOne({ code });
      if (existingEvent && !existingEvent.isActive) {
        return response.status(409).json({ error: "This event is closed" });
      }
      return response.status(404).json({ error: "Event not found" });
    }

    return response.json({
      event: serializeEvent(event, request.user),
    });
  } catch (error) {
    next(error);
  }
}

export async function getEvent(request, response) {
  const event = await Event.findById(request.event._id)
    .populate("host", "name email role")
    .populate("participants", "name email role");

  return response.json({
    event: serializeEvent(event, request.user),
  });
}

export async function closeEvent(request, response, next) {
  try {
    const event = request.event;
    const userId = request.user._id.toString();

    if (
      request.user.role !== "admin"
      && event.host.toString() !== userId
    ) {
      return response.status(403).json({ error: "Only the event host or an admin can close this event" });
    }

    if (!event.isActive) {
      const populatedEvent = await Event.findById(event._id).populate("host", "name email role");
      return response.json({ event: serializeEvent(populatedEvent, request.user) });
    }

    event.isActive = false;
    await event.save();
    emitEvent(event._id.toString(), "event:closed", {
      event: serializeEvent(event, request.user),
    });

    const populatedEvent = await Event.findById(event._id).populate("host", "name email role");
    return response.json({
      event: serializeEvent(populatedEvent, request.user),
    });
  } catch (error) {
    next(error);
  }
}
