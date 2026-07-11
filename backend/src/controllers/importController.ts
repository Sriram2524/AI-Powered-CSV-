import { Request, Response, NextFunction } from "express";
import { parseCsvBuffer } from "../services/csvService";
import { extractCrmRecordsWithAi } from "../services/aiService";
import { validateAndFilterRecords } from "../services/validationService";
import { ImportResult } from "../types/crm";
import { logger } from "../utils/logger";

export async function handleCsvImport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: "No CSV file uploaded" });
      return;
    }

    const rawRows = parseCsvBuffer(req.file.buffer);
    logger.info(`Parsed ${rawRows.length} rows from uploaded CSV`);

    const aiRecords = await extractCrmRecordsWithAi(rawRows);

    const { validRecords, skippedRecords } = validateAndFilterRecords(
      aiRecords,
      0
    );

    const result: ImportResult = {
      success: true,
      totalRows: rawRows.length,
      totalImported: validRecords.length,
      totalSkipped: skippedRecords.length,
      records: validRecords,
      skippedRecords,
    };

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export function handleHealthCheck(_req: Request, res: Response): void {
  res.status(200).json({ success: true, status: "ok", timestamp: new Date().toISOString() });
}