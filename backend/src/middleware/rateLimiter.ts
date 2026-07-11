import rateLimit from "express-rate-limit";

/**
 * Limits the AI-heavy /api/import endpoint to prevent abuse
 * and control AI provider costs.
 */
export const importRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many import requests. Please try again later.",
  },
});