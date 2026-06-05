import { prisma } from "../../config/prisma.js";
import { asyncHandler, buildPrismaQuery, sendCreated, sendPaginated, sendSuccess } from "../../utils/index.js";
import { AppError } from "../../utils/errors.js";
import { dispensePrescription as pharmacyDispensePrescription } from "../../services/pharmacy.service.js";

export const getAllPrescriptions = asyncHandler(async (req, res, next) => {
  const query = buildPrismaQuery(req.query, {});
  
  const { patientId, doctorId, status } = req.query;
  const where = { ...query.where };
  if (patientId) where.patientId = patientId;
  if (doctorId) where.doctorId = doctorId;
  if (status) where.status = status;

  const [data, total] = await Promise.all([
    prisma.prescription.findMany({
      where,
      orderBy: query.orderBy,
      skip: query.skip,
      take: query.take,
      include: {
        patient: true,
        doctor: { include: { user: true } },
        items: {
          include: { medication: { select: { name: true } } }
        }
      }
    }),
    prisma.prescription.count({ where })
  ]);

  if (data) {
    data.forEach(rx => {
      if (rx.doctor?.user?.name) {
        rx.doctor.firstName = rx.doctor.user.name.split(" ")[0] || "";
        rx.doctor.lastName = rx.doctor.user.name.split(" ").slice(1).join(" ") || "";
      }
    });
  }

  return sendPaginated(res, data, total, query.meta?.page || 1, query.meta?.limit || 10, "Prescriptions fetched");
});

export const getPrescriptionById = asyncHandler(async (req, res, next) => {
  const data = await prisma.prescription.findUnique({
    where: { id: req.params.id },
    include: {
      patient: true,
      doctor: { include: { user: true } },
      items: {
        include: { medication: { select: { name: true } } }
      },
      appointment: { select: { scheduledStart: true, scheduledEnd: true, reason: true } }
    }
  });

  if (!data) throw new AppError("Prescription not found", 404);

  if (data.doctor?.user?.name) {
    data.doctor.firstName = data.doctor.user.name.split(" ")[0] || "";
    data.doctor.lastName = data.doctor.user.name.split(" ").slice(1).join(" ") || "";
  }

  return sendSuccess(res, data, "Prescription fetched");
});

export const createPrescription = asyncHandler(async (req, res, next) => {
  if (req.body.appointmentId) {
    const appt = await prisma.appointment.findUnique({ where: { id: req.body.appointmentId } });
    if (!appt) throw new AppError("Appointment not found", 404);
  }

  const items = req.body.items || [];
  const validItems = items.map(item => ({
    medicationId: item.medicationId,
    quantity: item.quantity,
    dosage: item.dosage,
    frequency: item.instructions || item.frequency || "Once a day",
    durationDays: item.durationDays || 1,
    notes: item.notes || null,
  }));

  const data = await prisma.prescription.create({
    data: {
      patientId: req.body.patientId,
      doctorId: req.body.doctorId,
      appointmentId: req.body.appointmentId,
      instructions: req.body.instructions,
      items: {
        create: validItems
      }
    },
    include: { items: true }
  });

  return sendCreated(res, data, "Prescription created");
});

export const dispensePrescription = asyncHandler(async (req, res, next) => {
  // Service call
  const updatedPrescription = await pharmacyDispensePrescription(req.params.id, req.user?.id);
  return sendSuccess(res, updatedPrescription, "Prescription dispensed");
});

export const updatePrescription = asyncHandler(async (req, res, next) => {
  const existing = await prisma.prescription.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Prescription not found", 404);

  const data = await prisma.prescription.update({
    where: { id: req.params.id },
    data: req.body
  });
  return sendSuccess(res, data, "Prescription updated");
});

export const deletePrescription = asyncHandler(async (req, res, next) => {
  const existing = await prisma.prescription.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Prescription not found", 404);

  await prisma.prescription.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllPrescriptions as listResources,
  getPrescriptionById as getResourceById,
  createPrescription as createResource,
  updatePrescription as updateResource,
  deletePrescription as deleteResource,
  dispensePrescription as dispense
};
