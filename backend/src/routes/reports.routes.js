import { Router } from "express";
import {
  getRevenueByMonth,
  getAppointmentVolumeByDoctor,
  getPatientVisitTrends,
  getTopMedicationsDispensed,
  getDashboardKPIs,
} from "../controllers/reports.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

export const reportsRouter = Router();

reportsRouter.use(protect);

reportsRouter.get("/revenue-by-month", restrictTo("ADMIN"), getRevenueByMonth);
reportsRouter.get("/appointment-volume-by-doctor", restrictTo("ADMIN"), getAppointmentVolumeByDoctor);
reportsRouter.get("/patient-visit-trends", restrictTo("ADMIN"), getPatientVisitTrends);
reportsRouter.get("/top-medications-dispensed", restrictTo("ADMIN"), getTopMedicationsDispensed);
reportsRouter.get("/dashboard-kpis", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), getDashboardKPIs);
