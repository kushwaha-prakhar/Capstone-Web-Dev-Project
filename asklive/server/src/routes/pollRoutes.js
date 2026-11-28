import { Router } from "express";
import {
  closePoll,
  createPoll,
  getPolls,
  votePoll,
} from "../controllers/pollController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { eventAccess } from "../middleware/eventAccess.js";
import Poll from "../models/Poll.js";
import Event from "../models/Event.js";

const router = Router({ mergeParams: true });

router.get("/", requireAuth, eventAccess, getPolls);
router.post("/", requireAuth, eventAccess, async (request, response, next) => {
  try {
    const userId = request.user._id.toString();
    if (request.user.role !== "admin" && request.event.host.toString() !== userId) {
      return response.status(403).json({ error: "Only the event host or an admin can create polls" });
    }
    next();
  } catch (error) {
    next(error);
  }
}, createPoll);

export const pollActionRoutes = Router();

pollActionRoutes.post("/:id/vote", requireAuth, requireRole("audience"), votePoll);
pollActionRoutes.patch("/:id/close", requireAuth, async (request, response, next) => {
  try {
    const poll = await Poll.findById(request.params.id);
    if (!poll) {
      return response.status(404).json({ error: "Poll not found" });
    }
    const event = await Event.findById(poll.event);
    if (!event) {
      return response.status(404).json({ error: "Event not found" });
    }
    const userId = request.user._id.toString();
    if (request.user.role !== "admin" && event.host.toString() !== userId) {
      return response.status(403).json({ error: "Only the event host or an admin can close polls" });
    }
    request.poll = poll;
    next();
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(404).json({ error: "Poll not found" });
    }
    next(error);
  }
}, closePoll);

export default router;
