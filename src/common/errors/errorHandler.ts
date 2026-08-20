import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "../../config/env.js";
import { AppError } from "./AppError.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  console.error(error);

  if (error instanceof ZodError) {
    res.status(422).json({
      success: false,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      errors: error.flatten().fieldErrors,
    });

    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(422).json({
      success: false,
      message: "Database validation failed",
      code: "DATABASE_VALIDATION_ERROR",
      errors: Object.values(error.errors).map((item) => item.message),
    });

    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: "Invalid resource ID",
      code: "INVALID_ID",
    });

    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.code && {
        code: error.code,
      }),
    });

    return;
  }

  res.status(500).json({
    success: false,
    message:
      env.NODE_ENV === "production"
        ? "Internal server error"
        : error instanceof Error
          ? error.message
          : "Internal server error",
    code: "INTERNAL_SERVER_ERROR",
  });
};