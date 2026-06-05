import { Router } from "express";
import {
  listAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  getTodayAppointments,
  getAppointmentsQueue,
} from "../controllers/appointments.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { auditAction } from "../middleware/auditLog.middleware.js";

export const appointmentsRouter = Router();

appointmentsRouter.use(protect);

appointmentsRouter.get("/today", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), getTodayAppointments);
appointmentsRouter.get("/queue", restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), getAppointmentsQueue);

appointmentsRouter
  .route("/")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"), listAppointments)
  .post(restrictTo("ADMIN", "RECEPTIONIST"), createAppointment);

appointmentsRouter
  .route("/:id")
  .get(restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"), getAppointmentById)
  .patch(
    restrictTo("ADMIN", "DOCTOR", "RECEPTIONIST"),
    updateAppointment,
    auditAction("APPOINTMENT_STATUS_UPDATED", "Appointment")
  )
  .delete(restrictTo("ADMIN", "RECEPTIONIST"), deleteAppointment);
