import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { signToken } from "../utils/jwt.js";
import { createUnauthorizedError, createForbiddenError } from "../utils/errors.js";

/**
 * Returns the HMS profile for the authenticated user
 */
export const me = async (req, res, next) => {
  if (!req.user) {
    return next(createUnauthorizedError("User profile not found"));
  }

  return res.status(200).json({
    status: "success",
    data: req.user,
  });
};

/**
 * Local Login endpoint - Authenticates user and returns a local JWT
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createUnauthorizedError("Please provide email and password"));
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return next(createUnauthorizedError("Invalid email or password"));
    }

    if (!user.isActive) {
      return next(createForbiddenError("Your account has been deactivated. Contact your administrator."));
    }

    // Generate token
    const token = signToken(user);

    // Hide password from response
    user.passwordHash = undefined;

    return res.status(200).json({
      status: "success",
      token,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Local Password Reset - verified via backend logic
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!req.user) {
      return next(createUnauthorizedError("You must be logged in to reset password"));
    }

    if (!currentPassword || !newPassword) {
      return next(createUnauthorizedError("Please provide current and new passwords"));
    }

    // Refresh user data to get the password hash
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return next(createUnauthorizedError("User not found"));
    }

    // Verify current password
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return next(createUnauthorizedError("Incorrect temporary password"));
    }

    // Hash and update to new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashedNewPassword,
        mustResetPassword: false
      }
    });

    return res.status(200).json({
      status: "success",
      message: "Password reset successful"
    });
  } catch (err) {
    next(err);
  }
};
