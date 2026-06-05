import { Router } from "express";
import { 
  createInvitation, 
  getAllInvitations, 
  deleteInvitation,
  acceptInvitation,
  resendInvitation
} from "../controllers/invitations.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { auditAction } from "../middleware/auditLog.middleware.js";

export const invitationsRouter = Router();

// Public route to accept invitation with token as path param
invitationsRouter.post("/accept/:token", acceptInvitation);

// Protected administrative routes
invitationsRouter.use(protect);
invitationsRouter.use(restrictTo("ADMIN", "SUPER_ADMIN"));

invitationsRouter.get("/", getAllInvitations);
invitationsRouter.post("/", createInvitation, auditAction("INVITATION_SENT", "Invitation"));
invitationsRouter.delete("/:id", deleteInvitation, auditAction("INVITATION_REVOKED", "Invitation"));
invitationsRouter.post("/:id/resend", resendInvitation, auditAction("INVITATION_RESENT", "Invitation"));
