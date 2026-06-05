import { Router } from "express";
import {
  createConsultation,
  getAllConsultations,
  getConsultationById,
  joinConsultation,
  endConsultation,
  cancelConsultation
} from "../controllers/telemedicine.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const telemedicineRouter = Router();

telemedicineRouter.use(protect);

telemedicineRouter.get("/", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), getAllConsultations);
telemedicineRouter.post("/", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), createConsultation);
telemedicineRouter.get("/:id", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getConsultationById);
telemedicineRouter.post("/:id/join", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), joinConsultation);
telemedicineRouter.patch("/:id/end", restrictTo("ADMIN", "DOCTOR"), endConsultation);
telemedicineRouter.patch("/:id/cancel", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), cancelConsultation);
