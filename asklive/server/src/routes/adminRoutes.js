import { Router } from "express";
import {
  deleteEvent,
  getEvents,
  getUsers,
  updateUserRole,
} from "../controllers/adminController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));
router.get("/users", getUsers);
router.get("/events", getEvents);
router.patch("/users/:id/role", updateUserRole);
router.delete("/events/:id", deleteEvent);

export default router;
