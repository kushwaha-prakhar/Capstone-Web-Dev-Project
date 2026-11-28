import { Router } from "express";
import {
  closeEvent,
  createEvent,
  getEvent,
  getMine,
  joinEvent,
} from "../controllers/eventController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { eventAccess } from "../middleware/eventAccess.js";

const router = Router();

router.post("/", requireAuth, requireRole("host"), createEvent);
router.get("/mine", requireAuth, getMine);
router.post("/join", requireAuth, requireRole("audience"), joinEvent);
router.get("/:eventId", requireAuth, eventAccess, getEvent);
router.patch("/:eventId/close", requireAuth, eventAccess, closeEvent);

export default router;
