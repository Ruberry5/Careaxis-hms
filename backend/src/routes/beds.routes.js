import { Router } from "express";
import {
  getAllWards, createWard, deleteWard,
  getBedsByWard, createBed, updateBedStatus,
  admitPatient, dischargePatient, getActiveAdmissions
} from "../controllers/beds.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const bedsRouter = Router();

bedsRouter.use(protect);

bedsRouter.get("/wards", getAllWards);
bedsRouter.post("/wards", restrictTo("ADMIN", "SUPER_ADMIN"), createWard);
bedsRouter.delete("/wards/:id", restrictTo("ADMIN", "SUPER_ADMIN"), deleteWard);

bedsRouter.get("/wards/:wardId/beds", getBedsByWard);
bedsRouter.post("/beds", restrictTo("ADMIN", "RECEPTIONIST"), createBed);
bedsRouter.patch("/beds/:id/status", restrictTo("ADMIN", "RECEPTIONIST", "DOCTOR"), updateBedStatus);

bedsRouter.get("/admissions/active", getActiveAdmissions);
bedsRouter.post("/admissions", restrictTo("ADMIN", "RECEPTIONIST", "DOCTOR"), admitPatient);
bedsRouter.patch("/admissions/:id/discharge", restrictTo("ADMIN", "RECEPTIONIST", "DOCTOR"), dischargePatient);
