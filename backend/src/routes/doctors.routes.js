import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from "../controllers/doctors.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const doctorsRouter = Router();

doctorsRouter.use(protect);

doctorsRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource);

doctorsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);
