
import { AppError } from "../utils/error.js";
import logger from "../config/logger.js";

const errorHandler = (err, req, res, next) => {
  // Handle known application errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.code,
      message: err.message
    });
  }

  // Log unexpected errors
  logger.error("UNHANDLED ERROR", {
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method
  });

  // Send generic response
  return res.status(500).json({
    success: false,
    error: "INTERNAL_SERVER_ERROR",
    message: "Something went wrong"
  });
};

export default errorHandler;
