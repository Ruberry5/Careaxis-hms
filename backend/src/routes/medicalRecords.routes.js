import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from "../controllers/medicalRecords.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const medicalRecordsRouter = Router();

medicalRecordsRouter.use(protect);

medicalRecordsRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource);

medicalRecordsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);
