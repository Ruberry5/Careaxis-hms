import { Router } from "express";
import { createResource } from "../controllers/users.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { auditAction } from "../middleware/auditLog.middleware.js";

export const usersRouter = Router();

usersRouter.use(protect);

// SUPER_ADMIN can manage all users, ADMIN can manage common staff
usersRouter.post("/", 
  restrictTo("ADMIN", "SUPER_ADMIN"), 
  createResource, 
  auditAction("USER_CREATED", "User")
);
