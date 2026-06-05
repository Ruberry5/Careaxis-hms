import { verifyToken } from "../utils/jwt.js";
import { prisma } from "../config/prisma.js";
import { createForbiddenError, createUnauthorizedError } from "../utils/errors.js";

/**
 * Middleware to protect routes and verify local JWT tokens
 */
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(createUnauthorizedError("Missing or invalid authorization header"));
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify local JWT
    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.id) {
      return next(createUnauthorizedError("Invalid or expired session. Please login again."));
    }

    // Fetch fresh user data from Prisma
    const user = await prisma.user.findUnique({
        where: { id: decoded.id }
    });

    if (!user) {
      return next(createUnauthorizedError("User profile not found in HMS directory."));
    }

    if (!user.isActive) {
      return next(createUnauthorizedError("This user account is no longer active."));
    }

    // Attach user information to the request object
    req.user = user;
    
    return next();
  } catch (err) {
    console.error("Auth Middleware Error:", err.name === 'TokenExpiredError' ? 'Token Expired' : err.message);
    return next(createUnauthorizedError("Authentication failed."));
  }
};

/**
 * Middleware to restrict access to specific roles
 * SUPER_ADMIN has bypass authority for all restricted routes
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(createUnauthorizedError("You are not logged in"));
    }

    // Advanced Authorization: SUPER_ADMIN bypass
    if (req.user.role === "SUPER_ADMIN") {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return next(createForbiddenError("You do not have permission to perform this action"));
    }
    
    return next();
  };
};
