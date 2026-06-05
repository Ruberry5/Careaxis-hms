import { Router } from "express";
import { 
  listResources, getResourceById, createResource, 
  updateResource, deleteResource, recordPayment 
} from "../../controllers/billing/invoices.controller.js";
import { protect, restrictTo } from "../../middleware/auth.middleware.js";

export const invoicesRouter = Router();

invoicesRouter.use(protect);

invoicesRouter
  .route("/")
  .get(restrictTo("ADMIN", "RECEPTIONIST"), listResources)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createResource);

invoicesRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "RECEPTIONIST", "PATIENT"), getResourceById)
  .patch(restrictTo("ADMIN", "RECEPTIONIST"), updateResource)
  .delete(restrictTo("ADMIN"), deleteResource);

invoicesRouter.post("/:id/payments", 
  restrictTo("ADMIN", "RECEPTIONIST"), 
  recordPayment
);
