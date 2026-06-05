import { Router } from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} from "../../controllers/billing/payments.controller.js";
import { protect, restrictTo } from "../../middleware/auth.middleware.js";
import { auditAction } from "../../middleware/auditLog.middleware.js";

export const paymentsRouter = Router();

paymentsRouter.use(protect);

paymentsRouter
  .route("/")
  .get(restrictTo("ADMIN", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource, auditAction("PAYMENT_RECORDED", "Payment"));

paymentsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "RECEPTIONIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);
