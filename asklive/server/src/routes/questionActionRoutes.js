import { Router } from "express";
import {
  toggleUpvote,
  markAnswered,
  deleteQuestion,
} from "../controllers/questionController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";

const router = Router();

router.post("/:id/upvote", requireAuth, requireRole("audience"), toggleUpvote);
router.patch("/:id/answer", requireAuth, markAnswered);
router.delete("/:id", requireAuth, deleteQuestion);

export default router;
