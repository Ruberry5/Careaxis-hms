import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  listPatientAppointments,
} from "../controllers/patients.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { auditAction } from "../middleware/auditLog.middleware.js";

export const patientsRouter = Router();

patientsRouter.use(protect);

patientsRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource, auditAction("PATIENT_CREATED", "Patient"));

patientsRouter.get(
  "/:id/appointments",
  restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"),
  listPatientAppointments
);

patientsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(
    restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"),
    updateResource,
    auditAction("PATIENT_UPDATED", "Patient")
  )
  .delete(restrictTo("ADMIN"), deleteResource);
