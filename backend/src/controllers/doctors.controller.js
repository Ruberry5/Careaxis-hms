import { prisma } from "../config/prisma.js";
import { asyncHandler, sendPaginated, sendSuccess, sendCreated, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";
import { buildPrismaQuery } from "../utils/queryBuilder.js";

export const getAllDoctors = asyncHandler(async (req, res, next) => {
  const { meta, ...prismaQuery } = buildPrismaQuery(req.query);
  
  const [data, total] = await Promise.all([
    prisma.doctor.findMany({
      ...prismaQuery,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            isActive: true
          }
        },
        department: true
      }
    }),
    prisma.doctor.count({ where: prismaQuery.where })
  ]);

  return sendPaginated(res, data, total, meta.page, meta.limit, "Doctors fetched");
});

export const getDoctorById = asyncHandler(async (req, res, next) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id: req.params.id },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          isActive: true
        }
      },
      department: true,
      appointments: {
        take: 10,
        orderBy: { scheduledStart: 'desc' },
        include: { patient: true }
      }
    }
  });

  if (!doctor) throw new AppError("Doctor not found", 404);
  
  return sendSuccess(res, doctor, "Doctor fetched");
});

export const createDoctor = asyncHandler(async (req, res, next) => {
  const { firstName, lastName, email, specialization, licenseNumber, consultationFee, departmentId } = req.body;

  // Use a transaction to ensure both user and doctor are created or neither
  const result = await prisma.$transaction(async (tx) => {
    // 1. Create the User
    const user = await tx.user.create({
      data: {
        firstName,
        lastName,
        email,
        role: "DOCTOR",
        isActive: true,
        mustResetPassword: true,
        passwordHash: "$2a$12$development-placeholder-hash" // This should ideally be a hashed random string
      }
    });

    // 2. Create the Doctor entry linked to the new User
    const doctor = await tx.doctor.create({
      data: {
        userId: user.id,
        specialization,
        licenseNumber,
        consultationFee,
        departmentId
      },
      include: { user: true }
    });

    return doctor;
  });

  return sendCreated(res, result, "Doctor profile and user account created successfully");
});

export const updateDoctor = asyncHandler(async (req, res, next) => {
  const doctor = await prisma.doctor.findUnique({ where: { id: req.params.id } });
  if (!doctor) throw new AppError("Doctor not found", 404);

  const updatedDoctor = await prisma.doctor.update({
    where: { id: req.params.id },
    data: req.body,
    include: { user: true, department: true }
  });

  return sendSuccess(res, updatedDoctor, "Doctor profile updated");
});

export const deleteDoctor = asyncHandler(async (req, res, next) => {
  const existing = await prisma.doctor.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Doctor not found", 404);

  // We should ideally deactivate the user instead of deleting everything, 
  // but following standard delete for now
  await prisma.doctor.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export const getDoctorSchedule = asyncHandler(async (req, res, next) => {
  const doctor = await prisma.doctor.findUnique({ where: { id: req.params.id } });
  if (!doctor) throw new AppError("Doctor not found", 404);

  const appointments = await prisma.appointment.findMany({
    where: { doctorId: req.params.id },
    orderBy: { scheduledStart: 'asc' },
    include: { patient: true }
  });

  return sendSuccess(res, appointments, "Doctor schedule fetched");
});

export {
  getAllDoctors as listResources,
  getDoctorById as getResourceById,
  createDoctor as createResource,
  updateDoctor as updateResource,
  deleteDoctor as deleteResource
};
