import axios from "axios";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { asyncHandler, sendSuccess, sendCreated, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";

const DAILY_API = "https://api.daily.co/v1";
const dailyHeaders = () => ({
  Authorization: `Bearer ${env.dailyApiKey}`,
  "Content-Type": "application/json"
});

// Create a new telemedicine consultation and Daily.co room
export const createConsultation = asyncHandler(async (req, res) => {
  const { patientId, doctorId, scheduledAt, notes } = req.body;

  // Generate unique room name
  const roomName = `careaxis-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  // Create room in Daily.co
  const dailyResponse = await axios.post(`${DAILY_API}/rooms`, {
    name: roomName,
    privacy: "private",
    properties: {
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 24 hours
      enable_chat: true,
      enable_screenshare: true,
      start_video_off: false,
      start_audio_off: false
    }
  }, { headers: dailyHeaders() });

  const roomUrl = dailyResponse.data.url;

  // Save to database
  const consultation = await prisma.telemedicineConsultation.create({
    data: {
      patientId,
      doctorId,
      roomName,
      roomUrl,
      scheduledAt: new Date(scheduledAt),
      notes,
      status: "SCHEDULED"
    },
    include: {
      patient: { select: { firstName: true, lastName: true, mrn: true } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } }
    }
  });

  return sendCreated(res, consultation, "Consultation created");
});

// Get all consultations
export const getAllConsultations = asyncHandler(async (req, res) => {
  const consultations = await prisma.telemedicineConsultation.findMany({
    include: {
      patient: { select: { firstName: true, lastName: true, mrn: true } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } }
    },
    orderBy: { scheduledAt: 'desc' }
  });
  return sendSuccess(res, consultations, "Consultations fetched");
});

// Get single consultation
export const getConsultationById = asyncHandler(async (req, res) => {
  const consultation = await prisma.telemedicineConsultation.findUnique({
    where: { id: req.params.id },
    include: {
      patient: { select: { firstName: true, lastName: true, mrn: true } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } }
    }
  });
  if (!consultation) throw new AppError("Consultation not found", 404);
  return sendSuccess(res, consultation, "Consultation fetched");
});

// Generate a meeting token for a participant
export const joinConsultation = asyncHandler(async (req, res) => {
  const consultation = await prisma.telemedicineConsultation.findUnique({
    where: { id: req.params.id }
  });
  if (!consultation) throw new AppError("Consultation not found", 404);
  if (consultation.status === "CANCELLED") {
    throw new AppError("This consultation has been cancelled", 400);
  }

  // Generate a Daily.co meeting token
  const tokenResponse = await axios.post(`${DAILY_API}/meeting-tokens`, {
    properties: {
      room_name: consultation.roomName,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 2, // 2 hours
      is_owner: req.user.role === "DOCTOR" || req.user.role === "ADMIN"
    }
  }, { headers: dailyHeaders() });

  // Mark as ACTIVE if SCHEDULED
  if (consultation.status === "SCHEDULED") {
    await prisma.telemedicineConsultation.update({
      where: { id: req.params.id },
      data: { status: "ACTIVE", startedAt: new Date() }
    });
  }

  return sendSuccess(res, {
    token: tokenResponse.data.token,
    roomUrl: consultation.roomUrl,
    roomName: consultation.roomName
  }, "Token generated");
});

// End consultation
export const endConsultation = asyncHandler(async (req, res) => {
  const { notes } = req.body;
  const consultation = await prisma.telemedicineConsultation.findUnique({
    where: { id: req.params.id }
  });
  if (!consultation) throw new AppError("Consultation not found", 404);

  const updated = await prisma.telemedicineConsultation.update({
    where: { id: req.params.id },
    data: {
      status: "COMPLETED",
      endedAt: new Date(),
      notes: notes || consultation.notes
    }
  });

  // Delete the Daily.co room
  try {
    await axios.delete(`${DAILY_API}/rooms/${consultation.roomName}`, {
      headers: dailyHeaders()
    });
  } catch (err) {
    console.warn("Failed to delete Daily.co room:", err.message);
  }

  return sendSuccess(res, updated, "Consultation ended");
});

// Cancel consultation
export const cancelConsultation = asyncHandler(async (req, res) => {
  const consultation = await prisma.telemedicineConsultation.findUnique({
    where: { id: req.params.id }
  });
  if (!consultation) throw new AppError("Consultation not found", 404);
  if (consultation.status === "COMPLETED") {
    throw new AppError("Cannot cancel a completed consultation", 400);
  }

  const updated = await prisma.telemedicineConsultation.update({
    where: { id: req.params.id },
    data: { status: "CANCELLED" }
  });

  // Delete the Daily.co room
  try {
    await axios.delete(`${DAILY_API}/rooms/${consultation.roomName}`, {
      headers: dailyHeaders()
    });
  } catch (err) {
    console.warn("Failed to delete Daily.co room:", err.message);
  }

  return sendSuccess(res, updated, "Consultation cancelled");
});
