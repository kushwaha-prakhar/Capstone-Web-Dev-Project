import Event from "../models/Event.js";

export async function eventAccess(request, response, next) {
  try {
    const eventId = request.params.eventId;
    const event = await Event.findById(eventId);

    if (!event) {
      return response.status(404).json({ error: "Event not found" });
    }

    const userId = request.user._id.toString();
    const isHost = event.host.toString() === userId;
    const isParticipant = event.participants.some(
      (participantId) => participantId.toString() === userId,
    );

    if (request.user.role !== "admin" && !isHost && !isParticipant) {
      return response.status(403).json({ error: "You do not have access to this event" });
    }

    request.event = event;
    next();
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "Event not found" });
    }
    next(error);
  }
}

