import { Router } from "express";
import {
  getAllLabTests,
  getAllLabOrders,
  getLabOrderById,
  createLabOrder,
  updateLabOrderStatus,
  enterLabResult
} from "../controllers/lab.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const labRouter = Router();

labRouter.use(protect);

labRouter.get("/tests", getAllLabTests);

labRouter.get("/orders", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), getAllLabOrders);
labRouter.post("/orders", restrictTo("ADMIN", "DOCTOR"), createLabOrder);
labRouter.get("/orders/:id", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), getLabOrderById);
labRouter.patch("/orders/:id/status", restrictTo("ADMIN", "DOCTOR"), updateLabOrderStatus);
labRouter.patch("/orders/:id/items/:itemId/result", 
  restrictTo("ADMIN", "DOCTOR"), 
  enterLabResult
);
