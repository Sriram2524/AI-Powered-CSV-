import { Request, Response } from "express";
import { MulterError } from "multer";
import { logger } from "../utils/logger";
import { CsvParseError } from "../services/csvService";
import { AiExtractionError } from "../services/aiService";

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: unknown
): void {
  logger.error(`Unhandled error on ${req.method} ${req.originalUrl}`, err);

  if (err instanceof CsvParseError) {
    res.status(400).json({ success: false, error: err.message });
    return;
  }

  if (err instanceof AiExtractionError) {
    res.status(502).json({ success: false, error: err.message });
    return;
  }

  if (err instanceof MulterError) {
    res.status(400).json({ success: false, error: `Upload error: ${err.message}` });
    return;
  }

  res.status(500).json({
    success: false,
    error: "Internal server error",
  });
}