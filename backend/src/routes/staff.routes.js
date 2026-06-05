import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from "../controllers/staff.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const staffRouter = Router();

staffRouter.use(protect);

staffRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource);

staffRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);
