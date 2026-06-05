import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from "../controllers/auditLogs.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const auditLogsRouter = Router();

auditLogsRouter.use(protect);

auditLogsRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource);

auditLogsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);
