import { ZodError } from "zod";

export const validateRequest = (schema, property = "body") => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[property]);
      req[property] = parsed;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const message = err.issues.map((issue) => issue.message).join(", ");
        return res.status(400).json({ message });
      }

      next(err);
    }
  };
};

