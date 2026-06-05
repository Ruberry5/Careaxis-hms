import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  cloudinaryUrl: process.env.CLOUDINARY_URL,
  resendApiKey: process.env.RESEND_API_KEY,
  dailyApiKey: process.env.DAILY_API_KEY,
};

const required = ["JWT_SECRET"]; // DATABASE_URL is now optional for MockDB mode
for (const key of required) {
  if (!process.env[key]) {
      // In development, providing a fallback instead of crashing
      if (process.env.NODE_ENV === "development") {
          console.warn(`⚠️ Missing recommended environment variable: ${key}. Using development fallback.`);
          env[key] = "development-secret-key-12345";
      } else {
          throw new Error(`Missing required environment variable: ${key}`);
      }
  }
}
