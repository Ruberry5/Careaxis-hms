import { prisma } from "../config/prisma.js";
import { asyncHandler, sendCreated, sendPaginated, sendSuccess, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";
import { buildPrismaQuery } from "../utils/queryBuilder.js";

export const getAllPatients = asyncHandler(async (req, res, next) => {
  const { meta, ...prismaQuery } = buildPrismaQuery(req.query, {
    searchFields: ["firstName", "lastName", "mrn"],
    allowedSortFields: ["firstName", "lastName", "createdAt", "mrn"]
  });
  
  const [data, total] = await Promise.all([
    prisma.patient.findMany(prismaQuery),
    prisma.patient.count({ where: prismaQuery.where })
  ]);

  return sendPaginated(res, data, total, meta.page, meta.limit, "Patients fetched");
});

export const getPatientById = asyncHandler(async (req, res, next) => {
  const patient = await prisma.patient.findUnique({
    where: { id: req.params.id },
    include: {
      appointments: {
        take: 5,
        orderBy: { scheduledStart: 'desc' },
        include: { doctor: { include: { user: true } } }
      },
      medicalRecords: { take: 5, orderBy: { createdAt: 'desc' } },
      prescriptions: { take: 5, orderBy: { createdAt: 'desc' } }
    }
  });

  if (!patient) throw new AppError("Patient not found", 404);
  
  return sendSuccess(res, patient, "Patient fetched");
});

export const createPatient = asyncHandler(async (req, res, next) => {
  const { 
    firstName, lastName, email, phone, gender, 
    dateOfBirth, bloodGroup, mrn, address,
    allergies, emergencyContactName, emergencyContactPhone 
  } = req.body;
  
  if (mrn) {
      const existingMrn = await prisma.patient.findUnique({ where: { mrn } });
      if (existingMrn) throw new AppError("MRN already in use", 409);
  }

  const data = await prisma.patient.create({ 
    data: { 
      firstName, lastName, email, phone, gender,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      bloodGroup, mrn, address,
      allergies, emergencyContactName, emergencyContactPhone
    } 
  });
  
  return sendCreated(res, data, "Patient created");
});

export const updatePatient = asyncHandler(async (req, res, next) => {
  const existing = await prisma.patient.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Patient not found", 404);

  const data = await prisma.patient.update({
    where: { id: req.params.id },
    data: req.body
  });

  return sendSuccess(res, data, "Patient updated");
});

export const deletePatient = asyncHandler(async (req, res, next) => {
  const existing = await prisma.patient.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Patient not found", 404);

  await prisma.patient.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});
export const listPatientAppointments = asyncHandler(async (req, res, next) => {
  const query = buildPrismaQuery(req.query);
  const where = { ...query.where, patientId: req.params.id };

  const [data, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      skip: query.skip,
      take: query.take,
      include: { doctor: { include: { user: true } } }
    }),
    prisma.appointment.count({ where })
  ]);

  if (data) {
    data.forEach(app => {
      if (app.doctor?.user?.name) {
        app.doctor.firstName = app.doctor.user.name.split(" ")[0] || "";
        app.doctor.lastName = app.doctor.user.name.split(" ").slice(1).join(" ") || "";
      }
    });
  }

  return sendPaginated(res, data, total, query.meta.page, query.meta.limit, "Patient appointments");
});

export { 
  getAllPatients as listResources, 
  getPatientById as getResourceById, 
  createPatient as createResource, 
  updatePatient as updateResource, 
  deletePatient as deleteResource 
};
