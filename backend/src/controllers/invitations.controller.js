import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Resend } from "resend";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { createBadRequestError, createNotFoundError } from "../utils/errors.js";

// --- Resend email client ---
const resend = new Resend(env.resendApiKey);

/**
 * Sends the invitation email via Resend.
 * Returns the Resend response or throws on failure.
 */
async function sendInvitationEmail({ toEmail, firstName, lastName, role, tempPassword, token }) {
  console.log("[Invitation Email] Preparing to send to:", toEmail);
  console.log("[Invitation Email] RESEND_API_KEY present:", !!env.resendApiKey);

  const acceptLink = `${env.frontendUrl}/accept-invite/${token}`;
  console.log("[Invitation Email] Accept link:", acceptLink);

  const emailPayload = {
    from: "HMS System <noreply@careaxis.co.ke>",
    to: [toEmail],
    subject: "You have been invited to HMS",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 32px;">
        <h2 style="color: #1e3a5f;">Welcome to HMS, ${firstName}!</h2>
        <p>You have been invited to join the Hospital Management System as <strong>${role}</strong>.</p>
        <p>Your temporary login credentials are:</p>
        <ul>
          <li><strong>Email:</strong> ${toEmail}</li>
          <li><strong>Password:</strong> ${tempPassword}</li>
        </ul>
        <p>Please click the button below to accept your invitation and set a permanent password:</p>
        <a href="${acceptLink}"
           style="display:inline-block;padding:12px 24px;background:#1e3a5f;color:white;border-radius:8px;text-decoration:none;font-weight:bold;">
          Accept Invitation
        </a>
        <p style="margin-top:24px;color:#64748b;font-size:12px;">
          This link expires in 7 days. If you did not expect this invitation, you can ignore this email.
        </p>
      </div>
    `,
  };

  console.log("[Invitation Email] Sending via Resend...");
  const response = await resend.emails.send(emailPayload);
  console.log("[Invitation Email] Resend response:", JSON.stringify(response));
  return response;
}

/**
 * Controller for managing staff invitations
 */
export const createInvitation = async (req, res, next) => {
  const { email, role, firstName, lastName } = req.body;

  if (!email || !role || !firstName || !lastName) {
    return next(createBadRequestError("Email, role, first name, and last name are required"));
  }

  // Check if user already exists in Prisma
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return next(createBadRequestError("User with this email already exists"));
  }

  // Check for existing invitation (email is @unique in schema)
  const existingInvitation = await prisma.invitation.findUnique({
    where: { email },
  });
  if (existingInvitation && !existingInvitation.used && existingInvitation.expiresAt > new Date()) {
    return next(createBadRequestError("An active invitation already exists for this email"));
  }
  // If an expired/used invitation exists, delete it first so we can create a fresh one
  if (existingInvitation) {
    await prisma.invitation.delete({ where: { email } });
  }

  // Generate secure token and temporary password
  const token = crypto.randomBytes(32).toString("hex");
  const tempPassword = `HMS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  console.log("[createInvitation] Token generated:", token.slice(0, 8) + "...");
  console.log("[createInvitation] Temp password generated (not logged for security)");

  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(tempPassword, salt);

    // Create User record in Prisma with temporary password
    console.log("[createInvitation] Creating user in DB...");
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash,
        role,
        isActive: true,
        mustResetPassword: true,
      },
    });
    console.log("[createInvitation] User created with ID:", user.id);

    // Create Invitation record in Prisma (no userId field in schema)
    console.log("[createInvitation] Creating invitation record in DB...");
    const invitation = await prisma.invitation.create({
      data: {
        email,
        role,
        token,
        expiresAt,
        used: false,
        invitedById: req.user.id,
      },
    });
    console.log("[createInvitation] Invitation record created with ID:", invitation.id);

    // Send the invitation email
    let emailSent = false;
    let emailError = null;
    if (env.resendApiKey) {
      try {
        await sendInvitationEmail({ toEmail: email, firstName, lastName, role, tempPassword, token });
        emailSent = true;
        console.log("[createInvitation] Email sent successfully to:", email);
      } catch (err) {
        emailError = err.message;
        console.error("[createInvitation] Email sending failed:", err.message);
        // Do NOT fail the request — return credentials so admin can share manually
      }
    } else {
      console.warn("[createInvitation] RESEND_API_KEY not configured — skipping email send.");
    }

    return res.status(201).json({
      status: "success",
      data: {
        id: invitation.id,
        email: invitation.email,
        tempPassword,
        token: invitation.token,
        emailSent,
        ...(emailError ? { emailError } : {}),
      },
    });
  } catch (error) {
    console.error("[createInvitation] Error:", error);
    return next(error);
  }
};

export const getAllInvitations = async (req, res, next) => {
  try {
    const invitations = await prisma.invitation.findMany({
      include: {
        invitedBy: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      status: "success",
      results: invitations.length,
      data: invitations,
    });
  } catch (error) {
    return next(error);
  }
};

export const acceptInvitation = async (req, res, next) => {
  const { token } = req.params;

  try {
    const invitation = await prisma.invitation.findUnique({ where: { token } });

    if (!invitation || invitation.used || invitation.expiresAt < new Date()) {
      return next(createBadRequestError("Invalid or expired invitation token"));
    }

    await prisma.invitation.update({
      where: { id: invitation.id },
      data: { used: true, usedAt: new Date() },
    });

    return res.status(200).json({
      status: "success",
      message: "Invitation accepted. You can now login with your temporary credentials.",
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteInvitation = async (req, res, next) => {
  try {
    const invitation = await prisma.invitation.findUnique({ where: { id: req.params.id } });
    if (!invitation) return next(createNotFoundError("Invitation not found"));

    await prisma.invitation.delete({ where: { id: req.params.id } });

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

export const resendInvitation = async (req, res, next) => {
  try {
    const { id } = req.params;

    const invitation = await prisma.invitation.findUnique({ where: { id } });
    if (!invitation) return next(createNotFoundError("Invitation not found"));

    if (invitation.used) {
      return next(createBadRequestError("This invitation has already been accepted"));
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.invitation.update({
      where: { id },
      data: { token, expiresAt },
    });

    const newTempPassword = `HMS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const hashedPassword = await bcrypt.hash(newTempPassword, 10);

    const user = await prisma.user.update({
      where: { email: invitation.email },
      data: { 
        passwordHash: hashedPassword,
        mustResetPassword: true 
      }
    });

    let emailSent = false;
    if (env.resendApiKey && user) {
      try {
        await sendInvitationEmail({
          toEmail: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          tempPassword: newTempPassword,
          token
        });
        emailSent = true;
      } catch (err) {
        console.error("[resendInvitation] Email sending failed:", err.message);
      }
    }

    return res.status(200).json({
      status: "success",
      message: "Invitation resent successfully",
      emailSent
    });
  } catch (error) {
    return next(error);
  }
};
