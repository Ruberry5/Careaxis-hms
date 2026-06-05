import { Prisma } from "@prisma/client";

export const globalErrorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let status = err.status || "error";
  let message = err.message || "Internal server error";

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = 409;
      status = "fail";
      message = "Unique constraint violation";
    } else if (err.code === "P2025") {
      statusCode = 404;
      status = "fail";
      message = "Requested record was not found";
    }
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    status = "fail";
    message = "Invalid or expired token";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    status = "fail";
    message = "Validation failed";
  }

  return res.status(statusCode).json({
    status,
    message,
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
};
