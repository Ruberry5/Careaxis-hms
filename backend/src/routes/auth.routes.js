import { Router } from "express";
import { z } from "zod";
import { login, me, resetPassword } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authLimiter } from "../middleware/rateLimit.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const resetPasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export const authRouter = Router();

authRouter.post("/login", authLimiter, validateRequest(loginSchema), login);
authRouter.get("/me", protect, me);
authRouter.post("/reset-password", protect, validateRequest(resetPasswordSchema), resetPassword);
