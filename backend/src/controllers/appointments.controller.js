import { AppointmentStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { asyncHandler, sendCreated, sendPaginated, sendSuccess, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";
import { createAppointmentWithConflictCheck } from "../services/appointment.service.js";
import { completeAppointmentAndGenerateInvoice } from "../services/billing.service.js";
import { buildPrismaQuery } from "../utils/queryBuilder.js";

export const getAllAppointments = asyncHandler(async (req, res, next) => {
  const { meta, ...prismaQuery } = buildPrismaQuery(req.query);
  
  const [data, total] = await Promise.all([
    prisma.appointment.findMany({
      ...prismaQuery,
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            mrn: true
          }
        },
        doctor: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    }),
    prisma.appointment.count({ where: prismaQuery.where })
  ]);

  return sendPaginated(res, data, total, meta.page, meta.limit, "Appointments fetched");
});

export const getAppointmentById = asyncHandler(async (req, res, next) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: req.params.id },
    include: {
      patient: true,
      doctor: { include: { user: true } },
      medicalRecord: true,
      invoice: { include: { items: true, payments: true } }
    }
  });

  if (!appointment) throw new AppError("Appointment not found", 404);
  
  return sendSuccess(res, appointment, "Appointment fetched");
});

export const createAppointment = asyncHandler(async (req, res, next) => {
  const data = await createAppointmentWithConflictCheck(req.body);
  return sendCreated(res, data, "Appointment created");
});

export const updateAppointmentStatus = asyncHandler(async (req, res, next) => {
  const existing = await prisma.appointment.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Appointment not found", 404);

  const { status, notes } = req.body;
  if (status === "COMPLETED") {
    const result = await completeAppointmentAndGenerateInvoice(req.params.id);
    return sendSuccess(res, result, "Appointment completed and invoice generated");
  } else {
    const data = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status, notes }
    });
    return sendSuccess(res, data, "Appointment updated");
  }
});

export const getTodayAppointments = asyncHandler(async (req, res, next) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const data = await prisma.appointment.findMany({
    where: {
      scheduledStart: { gte: start, lte: end }
    },
    orderBy: { scheduledStart: "asc" },
    include: {
      patient: true,
      doctor: { include: { user: true } }
    }
  });

  if (data) {
    data.forEach(app => {
      if (app.doctor?.user?.name) {
        app.doctor.firstName = app.doctor.user.name.split(" ")[0] || "";
        app.doctor.lastName = app.doctor.user.name.split(" ").slice(1).join(" ") || "";
      }
    });
  }

  return sendSuccess(res, data, "Today's appointments fetched");
});

export const getQueue = asyncHandler(async (req, res, next) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const data = await prisma.appointment.findMany({
    where: {
      scheduledStart: { gte: start, lte: end },
      status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] }
    },
    orderBy: { scheduledStart: "asc" },
    include: { patient: true }
  });

  return sendSuccess(res, { queue: data, count: data.length }, "Queue fetched");
});

export const deleteAppointment = asyncHandler(async (req, res, next) => {
  const data = await prisma.appointment.findUnique({
    where: { id: req.params.id }
  });

  if (!data) throw new AppError("Appointment not found", 404);

  await prisma.appointment.delete({
    where: { id: req.params.id }
  });

  return sendNoContent(res, "Appointment deleted");
});

export {
  getAllAppointments as listAppointments,
  getAllAppointments as listResources,
  getAppointmentById as getResourceById,
  createAppointment as createResource,
  updateAppointmentStatus as updateAppointment,
  updateAppointmentStatus as updateResource,
  getQueue as getAppointmentsQueue
};
