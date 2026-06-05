export class AppError extends Error {
  constructor(message, statusCode = 500, status = "error") {
    super(message);
    this.statusCode = statusCode;
    this.status = status;
  }
}

export const createNotFoundError = (message = "Resource not found") =>
  new AppError(message, 404, "fail");

export const createForbiddenError = (message = "Forbidden") =>
  new AppError(message, 403, "fail");

export const createUnauthorizedError = (message = "Unauthorized") =>
  new AppError(message, 401, "fail");

export const createBadRequestError = (message = "Bad request") =>
  new AppError(message, 400, "fail");

export const createConflictError = (message = "Conflict") =>
  new AppError(message, 409, "fail");
