import { prisma } from "../config/prisma.js";
import { asyncHandler, sendSuccess, sendCreated, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";

// WARDS
export const getAllWards = asyncHandler(async (req, res) => {
  const wards = await prisma.ward.findMany({
    include: { _count: { select: { beds: true } } },
    orderBy: { name: 'asc' }
  });
  return sendSuccess(res, wards, "Wards fetched");
});

export const createWard = asyncHandler(async (req, res) => {
  const { name, description, floor, totalBeds } = req.body;
  const ward = await prisma.ward.create({
    data: { name, description, floor, totalBeds: Number(totalBeds) || 0 }
  });
  return sendCreated(res, ward, "Ward created");
});

export const deleteWard = asyncHandler(async (req, res) => {
  const existing = await prisma.ward.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Ward not found", 404);
  await prisma.ward.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

// BEDS
export const getBedsByWard = asyncHandler(async (req, res) => {
  const beds = await prisma.bed.findMany({
    where: { wardId: req.params.wardId },
    include: {
      admissions: {
        where: { dischargedAt: null },
        include: { patient: { select: { firstName: true, lastName: true, mrn: true } } },
        take: 1
      }
    },
    orderBy: { bedNumber: 'asc' }
  });
  return sendSuccess(res, beds, "Beds fetched");
});

export const createBed = asyncHandler(async (req, res) => {
  const { wardId, bedNumber } = req.body;
  const ward = await prisma.ward.findUnique({ where: { id: wardId } });
  if (!ward) throw new AppError("Ward not found", 404);
  const bed = await prisma.bed.create({
    data: { wardId, bedNumber, status: "AVAILABLE" }
  });
  return sendCreated(res, bed, "Bed created");
});

export const updateBedStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const bed = await prisma.bed.findUnique({ where: { id: req.params.id } });
  if (!bed) throw new AppError("Bed not found", 404);
  const updated = await prisma.bed.update({
    where: { id: req.params.id },
    data: { status }
  });
  return sendSuccess(res, updated, "Bed status updated");
});

// ADMISSIONS
export const admitPatient = asyncHandler(async (req, res) => {
  const { patientId, bedId, reason, notes } = req.body;
  
  const bed = await prisma.bed.findUnique({ where: { id: bedId } });
  if (!bed) throw new AppError("Bed not found", 404);
  if (bed.status !== "AVAILABLE") throw new AppError("Bed is not available", 400);

  const admission = await prisma.admission.create({
    data: { patientId, bedId, reason, notes, admittedAt: new Date() }
  });

  await prisma.bed.update({
    where: { id: bedId },
    data: { status: "OCCUPIED" }
  });

  return sendCreated(res, admission, "Patient admitted");
});

export const dischargePatient = asyncHandler(async (req, res) => {
  const admission = await prisma.admission.findUnique({ 
    where: { id: req.params.id } 
  });
  if (!admission) throw new AppError("Admission not found", 404);
  if (admission.dischargedAt) throw new AppError("Patient already discharged", 400);

  const updated = await prisma.admission.update({
    where: { id: req.params.id },
    data: { dischargedAt: new Date() }
  });

  await prisma.bed.update({
    where: { id: admission.bedId },
    data: { status: "AVAILABLE" }
  });

  return sendSuccess(res, updated, "Patient discharged");
});

export const getActiveAdmissions = asyncHandler(async (req, res) => {
  const admissions = await prisma.admission.findMany({
    where: { dischargedAt: null },
    include: {
      patient: { select: { firstName: true, lastName: true, mrn: true } },
      bed: { include: { ward: true } }
    },
    orderBy: { admittedAt: 'desc' }
  });
  return sendSuccess(res, admissions, "Active admissions fetched");
});
