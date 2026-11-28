import Question from "../models/Question.js";
import Event from "../models/Event.js";
import { serializeQuestion } from "../utils/serializers.js";
import { emitEvent } from "../socket/index.js";

export async function getQuestions(request, response, next) {
  try {
    const questions = await Question.find({ event: request.event._id })
      .populate("author", "name email role")
      .sort({ isAnswered: 1, createdAt: -1 });

    const sortedQuestions = questions.sort((first, second) => {
      if (first.isAnswered !== second.isAnswered) {
        return first.isAnswered ? 1 : -1;
      }
      return second.upvotes.length - first.upvotes.length;
    });

    return response.json({
      questions: sortedQuestions.map((question) => (
        serializeQuestion(question, request.user, true)
      )),
    });
  } catch (error) {
    next(error);
  }
}

export async function createQuestion(request, response, next) {
  try {
    if (!request.event.isActive) {
      return response.status(409).json({ error: "This event is closed" });
    }
    if (request.user.role !== "audience") {
      return response.status(403).json({ error: "Only audience users can post questions" });
    }
    if (typeof request.body?.text !== "string") {
      return response.status(400).json({ error: "Question text is required" });
    }

    const text = request.body.text.trim();
    if (!text || text.length > 300) {
      return response.status(400).json({ error: "Question text must be between 1 and 300 characters" });
    }
    if (typeof request.body.isAnonymous !== "undefined"
      && typeof request.body.isAnonymous !== "boolean") {
      return response.status(400).json({ error: "isAnonymous must be true or false" });
    }

    const question = await Question.create({
      event: request.event._id,
      author: request.user._id,
      text,
      isAnonymous: Boolean(request.body.isAnonymous),
      upvotes: [],
      isAnswered: false,
    });

    await question.populate("author", "name email role");
    emitEvent(request.event._id.toString(), "question:new", {
      question: serializeQuestion(question, null, false),
    });

    return response.status(201).json({
      question: serializeQuestion(question, request.user, true),
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleUpvote(request, response, next) {
  try {
    const event = await Event.findById(request.params.id)
      .select("_id isActive");
    const question = await Question.findById(request.params.id);

    if (!question) {
      return response.status(404).json({ error: "Question not found" });
    }

    const questionEvent = await Event.findById(question.event);
    if (!questionEvent) {
      return response.status(404).json({ error: "Event not found" });
    }
    if (!questionEvent.isActive) {
      return response.status(409).json({ error: "This event is closed" });
    }
    if (question.author.toString() === request.user._id.toString()) {
      return response.status(400).json({ error: "You cannot upvote your own question" });
    }
    if (questionEvent.participants
      && !questionEvent.participants.some(
        (participantId) => participantId.toString() === request.user._id.toString(),
      )
      && request.user.role !== "admin") {
      return response.status(403).json({ error: "You must join the event before upvoting" });
    }
    if (request.user.role !== "audience") {
      return response.status(403).json({ error: "Only audience users can upvote questions" });
    }

    let updatedQuestion = await Question.findOneAndUpdate(
      {
        _id: question._id,
        upvotes: { $ne: request.user._id },
      },
      {
        $addToSet: { upvotes: request.user._id },
      },
      { new: true },
    ).populate("author", "name email role");

    if (!updatedQuestion) {
      updatedQuestion = await Question.findOneAndUpdate(
        {
          _id: question._id,
          upvotes: request.user._id,
        },
        {
          $pull: { upvotes: request.user._id },
        },
        { new: true },
      ).populate("author", "name email role");
    }

    if (!updatedQuestion) {
      return response.status(404).json({ error: "Question not found" });
    }
    emitEvent(
      updatedQuestion.event.toString(),
      "question:updated",
      { question: serializeQuestion(updatedQuestion, null, false) },
    );

    return response.json({
      question: serializeQuestion(updatedQuestion, request.user, true),
    });
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "Question not found" });
    }
    next(error);
  }
}

export async function markAnswered(request, response, next) {
  try {
    const question = await Question.findById(request.params.id);
    if (!question) {
      return response.status(404).json({ error: "Question not found" });
    }

    const event = await Event.findById(question.event);
    if (!event) {
      return response.status(404).json({ error: "Event not found" });
    }

    const userId = request.user._id.toString();
    if (request.user.role !== "admin" && event.host.toString() !== userId) {
      return response.status(403).json({ error: "Only the event host or an admin can answer questions" });
    }

    question.isAnswered = true;
    await question.save();
    await question.populate("author", "name email role");
    emitEvent(
      question.event.toString(),
      "question:updated",
      { question: serializeQuestion(question, null, false) },
    );

    return response.json({
      question: serializeQuestion(question, request.user, true),
    });
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "Question not found" });
    }
    next(error);
  }
}

export async function deleteQuestion(request, response, next) {
  try {
    const question = await Question.findById(request.params.id);
    if (!question) {
      return response.status(404).json({ error: "Question not found" });
    }

    const event = await Event.findById(question.event);
    if (!event) {
      return response.status(404).json({ error: "Event not found" });
    }

    const userId = request.user._id.toString();
    if (request.user.role !== "admin" && event.host.toString() !== userId) {
      return response.status(403).json({ error: "Only the event host or an admin can delete questions" });
    }

    await question.deleteOne();
    emitEvent(
      question.event.toString(),
      "question:deleted",
      { id: question._id.toString() },
    );
    return response.json({ message: "Question deleted", id: question._id.toString() });
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "Question not found" });
    }
    next(error);
  }
}
