import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from "../controllers/departments.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const departmentsRouter = Router();

departmentsRouter.use(protect);

departmentsRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource);

departmentsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);
