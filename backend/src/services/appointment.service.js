import { AppointmentStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { createConflictError, createNotFoundError } from "../utils/errors.js";

export const assertDoctorAvailability = async ({ doctorId, scheduledStart, scheduledEnd, tx }) => {
  const start = new Date(scheduledStart);
  const end = new Date(scheduledEnd);

  if (!(start instanceof Date) || Number.isNaN(start.getTime())) {
    throw new Error("Invalid appointment start time");
  }

  if (!(end instanceof Date) || Number.isNaN(end.getTime()) || end <= start) {
    throw new Error("Invalid appointment end time");
  }

  const db = tx || prisma;

  const overlapping = await db.appointment.findFirst({
    where: {
      doctorId,
      status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
      scheduledStart: { lt: end },
      scheduledEnd: { gt: start },
    },
    select: { id: true, scheduledStart: true, scheduledEnd: true },
  });

  if (overlapping) {
    throw createConflictError("Doctor is not available in the requested time slot");
  }
};

export const createAppointmentWithConflictCheck = async (payload) => {
  return prisma.$transaction(async (tx) => {
    const doctor = await tx.doctor.findUnique({
      where: { id: payload.doctorId },
      select: { id: true },
    });

    if (!doctor) {
      throw createNotFoundError("Doctor not found");
    }

    await assertDoctorAvailability({
      doctorId: payload.doctorId,
      scheduledStart: payload.scheduledStart,
      scheduledEnd: payload.scheduledEnd,
      tx,
    });

    const created = await tx.appointment.create({
      data: {
        patientId: payload.patientId,
        doctorId: payload.doctorId,
        scheduledStart: new Date(payload.scheduledStart),
        scheduledEnd: new Date(payload.scheduledEnd),
        reason: payload.reason,
        notes: payload.notes,
        status: payload.status || AppointmentStatus.PENDING,
      },
    });

    return created;
  });
};
