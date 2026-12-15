
import logger from "../config/logger.js";

const requestLogger = (req, res, next) => {
  const start = Date.now();

  logger.debug("Incoming request", {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip
  });

  res.on("finish", () => {
    const duration = Date.now() - start;

    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`
    };

    if (res.statusCode >= 500) {
      logger.error("Request failed", logData);
    } else if (res.statusCode >= 400) {
      logger.warn("Client error", logData);
    } else {
      logger.info("Request completed", logData);
    }
  });

  next();
};

export default requestLogger;
