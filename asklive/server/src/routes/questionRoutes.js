import { Router } from "express";
import {
  createQuestion,
  getQuestions,
  toggleUpvote,
  markAnswered,
  deleteQuestion,
} from "../controllers/questionController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { eventAccess } from "../middleware/eventAccess.js";

const router = Router({ mergeParams: true });

router.get("/", requireAuth, eventAccess, getQuestions);
router.post("/", requireAuth, eventAccess, requireRole("audience"), createQuestion);

export default router;
