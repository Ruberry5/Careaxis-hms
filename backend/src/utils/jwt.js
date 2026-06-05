import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Generates a role-based JWT token with appropriate expiration
 */
export const signToken = (user, customExpiresIn = null) => {
  // Advanced feature: Dynamic expiration based on role
  let expiresIn = customExpiresIn || env.jwtExpiresIn || "8h";
  
  if (!customExpiresIn) {
    if (user.role === "PATIENT") {
      expiresIn = "7d"; // Patients get longer sessions as per requirement
    } else if (user.role === "ADMIN") {
      expiresIn = "2h"; // Admins get shorter secure sessions
    } else if (user.role === "SUPER_ADMIN") {
      expiresIn = "30m"; // Critical security for super admin
    } else {
      expiresIn = "8h"; // Default for others
    }
  }

  return jwt.sign(
    {
      sub: user.id,
      id: user.id,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      iat: Math.floor(Date.now() / 1000)
    },
    env.jwtSecret,
    { expiresIn }
  );
};

export const verifyToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};
