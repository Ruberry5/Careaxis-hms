import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  dispense,
} from "../../controllers/pharmacy/prescriptions.controller.js";
import { protect, restrictTo } from "../../middleware/auth.middleware.js";
import { auditAction } from "../../middleware/auditLog.middleware.js";

export const prescriptionsRouter = Router();

prescriptionsRouter.use(protect);

prescriptionsRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "PHARMACIST"), listResources)
  .post(restrictTo("ADMIN", "DOCTOR"), createResource, auditAction("PRESCRIPTION_CREATED", "Prescription"));

prescriptionsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "PHARMACIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "DOCTOR", "PHARMACIST"), updateResource)
  .delete(restrictTo("ADMIN", "DOCTOR"), deleteResource);

prescriptionsRouter.post(
  "/:id/dispense",
  restrictTo("ADMIN", "PHARMACIST"),
  dispense,
  auditAction("PRESCRIPTION_DISPENSED", "Prescription")
);
