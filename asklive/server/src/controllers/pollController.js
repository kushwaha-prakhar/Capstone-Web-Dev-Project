import Poll from "../models/Poll.js";
import Event from "../models/Event.js";
import { serializePoll } from "../utils/serializers.js";
import { emitEvent } from "../socket/index.js";

export async function getPolls(request, response, next) {
  try {
    const polls = await Poll.find({ event: request.event._id }).sort({ createdAt: -1 });
    return response.json({
      polls: polls.map((poll) => serializePoll(poll, request.user, true)),
    });
  } catch (error) {
    next(error);
  }
}

export async function createPoll(request, response, next) {
  try {
    if (!request.event.isActive) {
      return response.status(409).json({ error: "This event is closed" });
    }
    if (typeof request.body?.question !== "string"
      || !request.body.question.trim()
      || request.body.question.trim().length > 300) {
      return response.status(400).json({ error: "Poll question must be between 1 and 300 characters" });
    }
    if (!Array.isArray(request.body.options)
      || request.body.options.length < 2
      || request.body.options.length > 6) {
      return response.status(400).json({ error: "A poll must have between 2 and 6 options" });
    }

    const options = request.body.options.map((text) => {
      if (typeof text !== "string" || !text.trim() || text.trim().length > 150) {
        throw new Error("Each poll option must be between 1 and 150 characters");
      }
      return { text: text.trim(), votes: 0 };
    });

    const uniqueOptions = new Set(options.map((option) => option.text.toLowerCase()));
    if (uniqueOptions.size !== options.length) {
      return response.status(400).json({ error: "Poll options must be different" });
    }

    const poll = await Poll.create({
      event: request.event._id,
      question: request.body.question.trim(),
      options,
      voters: [],
      isOpen: true,
    });

    emitEvent(
      request.event._id.toString(),
      "poll:new",
      { poll: serializePoll(poll, null, false) },
    );

    return response.status(201).json({
      poll: serializePoll(poll, request.user, true),
    });
  } catch (error) {
    if (error.message?.includes("poll option")) {
      return response.status(400).json({ error: error.message });
    }
    next(error);
  }
}

export async function votePoll(request, response, next) {
  try {
    const poll = await Poll.findById(request.params.id);
    if (!poll) {
      return response.status(404).json({ error: "Poll not found" });
    }

    const event = await Event.findById(poll.event);
    if (!event) {
      return response.status(404).json({ error: "Event not found" });
    }
    if (!event.isActive || !poll.isOpen) {
      return response.status(409).json({ error: "This poll or event is closed" });
    }
    if (request.user.role !== "audience") {
      return response.status(403).json({ error: "Only audience users can vote" });
    }
    if (!event.participants.some(
      (participantId) => participantId.toString() === request.user._id.toString(),
    )) {
      return response.status(403).json({ error: "You must join the event before voting" });
    }

    const optionIndex = Number(request.body?.optionIndex);
    if (!Number.isInteger(optionIndex)
      || optionIndex < 0
      || optionIndex >= poll.options.length) {
      return response.status(400).json({ error: "A valid optionIndex is required" });
    }

    const updatedPoll = await Poll.findOneAndUpdate(
      {
        _id: poll._id,
        voters: { $ne: request.user._id },
      },
      {
        $addToSet: { voters: request.user._id },
        $inc: { [`options.${optionIndex}.votes`]: 1 },
      },
      { new: true },
    );

    if (!updatedPoll) {
      return response.status(409).json({ error: "You have already voted in this poll" });
    }

    emitEvent(
      poll.event.toString(),
      "poll:updated",
      { poll: serializePoll(updatedPoll, null, false) },
    );

    return response.json({
      poll: serializePoll(updatedPoll, request.user, true),
    });
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "Poll not found" });
    }
    next(error);
  }
}

export async function closePoll(request, response, next) {
  try {
    const poll = request.poll;
    if (!poll.isOpen) {
      return response.json({
        poll: serializePoll(poll, request.user, true),
      });
    }

    poll.isOpen = false;
    await poll.save();

    emitEvent(
      poll.event.toString(),
      "poll:updated",
      { poll: serializePoll(poll, null, false) },
    );

    return response.json({
      poll: serializePoll(poll, request.user, true),
    });
  } catch (error) {
    next(error);
  }
}
