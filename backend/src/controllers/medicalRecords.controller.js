import { prisma } from "../config/prisma.js";
import { asyncHandler, sendCreated, sendPaginated, sendSuccess, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";
import { buildPrismaQuery } from "../utils/queryBuilder.js";

export const getAllMedicalRecords = asyncHandler(async (req, res, next) => {
  const { meta, ...prismaQuery } = buildPrismaQuery(req.query);

  const [data, total] = await Promise.all([
    prisma.medicalRecord.findMany({
      ...prismaQuery,
      include: {
        patient: { select: { firstName: true, lastName: true } },
        doctor: {
          include: {
            user: { select: { firstName: true, lastName: true } }
          }
        },
        appointment: true
      }
    }),
    prisma.medicalRecord.count({ where: prismaQuery.where })
  ]);

  return sendPaginated(res, data, total, meta.page, meta.limit, "Medical records fetched");
});

export const getMedicalRecordById = asyncHandler(async (req, res, next) => {
  const record = await prisma.medicalRecord.findUnique({
    where: { id: req.params.id },
    include: {
      patient: { select: { firstName: true, lastName: true } },
      doctor: {
        include: {
          user: { select: { firstName: true, lastName: true } }
        }
      },
      appointment: true
    }
  });

  if (!record) throw new AppError("Medical record not found", 404);
  
  return sendSuccess(res, record, "Medical record fetched");
});

export const createMedicalRecord = asyncHandler(async (req, res, next) => {
  const appt = await prisma.appointment.findUnique({ where: { id: req.body.appointmentId } });
  if (!appt) throw new AppError("Appointment not found", 404);

  const data = await prisma.medicalRecord.create({ data: req.body });
  return sendCreated(res, data, "Medical record created");
});

export const updateMedicalRecord = asyncHandler(async (req, res, next) => {
  const existing = await prisma.medicalRecord.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Medical record not found", 404);

  const data = await prisma.medicalRecord.update({
    where: { id: req.params.id },
    data: req.body
  });
  return sendSuccess(res, data, "Medical record updated");
});

export const deleteMedicalRecord = asyncHandler(async (req, res, next) => {
  const existing = await prisma.medicalRecord.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Medical record not found", 404);

  await prisma.medicalRecord.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllMedicalRecords as listResources,
  getMedicalRecordById as getResourceById,
  createMedicalRecord as createResource,
  updateMedicalRecord as updateResource,
  deleteMedicalRecord as deleteResource
};
