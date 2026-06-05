import { AppointmentStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { createConflictError, createNotFoundError } from "../utils/errors.js";

export const completeAppointmentAndGenerateInvoice = async (appointmentId) => {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        doctor: { select: { id: true, consultationFee: true } },
        invoice: { select: { id: true } },
      },
    });

    if (!appointment) {
      throw createNotFoundError("Appointment not found");
    }

    if (appointment.invoice) {
      throw createConflictError("Invoice already exists for this appointment");
    }

    const updatedAppointment = await tx.appointment.update({
      where: { id: appointmentId },
      data: { status: AppointmentStatus.COMPLETED },
    });

    const consultationFee = appointment.doctor.consultationFee;

    const invoice = await tx.invoice.create({
      data: {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        subtotal: consultationFee,
        totalAmount: consultationFee,
        paymentStatus: PaymentStatus.UNPAID,
        items: {
          create: {
            description: "Doctor consultation fee",
            quantity: 1,
            unitPrice: consultationFee,
            amount: consultationFee,
          },
        },
      },
      include: {
        items: true,
      },
    });

    return { updatedAppointment, invoice };
  });
};
