import { ZodError } from "zod";

export const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        error.name = "ValidationError";
        error.details = error.flatten();
      }
      return next(error);
    }
  };
};
