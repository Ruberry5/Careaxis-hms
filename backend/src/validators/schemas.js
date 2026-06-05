import { z } from "zod";
import { AppointmentStatus, PaymentMethod, UserRole } from "@prisma/client";
import { AppError } from "../utils/errors.js";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const patientBaseSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dateOfBirth: z.string().datetime(),
  gender: z.string().min(1),
  bloodType: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email(),
  address: z.string().min(1),
  emergencyContactName: z.string().min(1),
  emergencyContactPhone: z.string().min(1),
  emergencyContactRelationship: z.string().min(1),
  insuranceProvider: z.string().optional(),
  insurancePolicyNumber: z.string().optional(),
  knownAllergies: z.array(z.string()).optional(),
  chronicConditions: z.array(z.string()).optional(),
});

export const createPatientSchema = patientBaseSchema;
export const updatePatientSchema = patientBaseSchema.partial();

const availabilitySlotSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
});

const doctorBaseSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  specialization: z.string().min(1),
  licenseNumber: z.string().min(1),
  departmentId: z.string().min(1),
  consultationFee: z.number().positive(),
  availabilitySchedule: z.array(availabilitySlotSchema),
});

export const createDoctorSchema = doctorBaseSchema;
export const updateDoctorSchema = doctorBaseSchema.partial();

export const createAppointmentSchema = z.object({
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().positive(),
  reason: z.string().optional(),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.nativeEnum(AppointmentStatus),
  notes: z.string().optional(),
});

export const createPrescriptionSchema = z.object({
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  appointmentId: z.string().min(1),
  items: z
    .array(
      z.object({
        medicationId: z.string().min(1),
        quantity: z.number().int().positive(),
        dosage: z.string().min(1),
        instructions: z.string().min(1),
      })
    )
    .min(1),
});

export const createPaymentSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.number().positive(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  referenceNumber: z.string().optional(),
});

export const dispenseSchema = z.object({
  prescriptionId: z.string().min(1),
});

export const updateInventorySchema = z.object({
  medicationId: z.string().min(1),
  quantity: z.number().int().min(0),
  reorderLevel: z.number().int().positive(),
  expiryDate: z.string().datetime(),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.nativeEnum(UserRole),
});

export const createDepartmentSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

export const validate = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    return next();
  } catch (error) {
    const message =
      error?.issues?.map((issue) => issue.message).join("; ") || "Invalid request payload";
    return next(new AppError(message, 400, "fail"));
  }
};
