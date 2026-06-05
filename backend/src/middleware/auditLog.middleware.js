import { prisma } from "../config/prisma.js";

const sanitizePayload = (payload) => {
  if (!payload || typeof payload !== "object") return payload;
  if (Array.isArray(payload)) return payload.map(sanitizePayload);

  const sanitized = {};
  for (const [key, value] of Object.entries(payload)) {
    if (key.toLowerCase().includes("password")) {
      continue;
    }
    sanitized[key] = typeof value === "object" && value !== null ? sanitizePayload(value) : value;
  }

  return sanitized;
};

export const auditAction = (action, resource) => {
  return (req, res, next) => {
    res.on("finish", async () => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        return;
      }

      try {
        await prisma.auditLog.create({
          data: {
            actorUserId: req.user?.id || null,
            action,
            entityType: resource,
            entityId: req.params?.id || null,
            metadata: {
              actorRole: req.user?.role || null,
              resource,
              payload: sanitizePayload(req.body),
            },
            ipAddress: req.ip,
            createdAt: new Date(),
          },
        });
      } catch (error) {
        console.error("Audit log write failed:", error.message);
      }
    });

    return next();
  };
};
