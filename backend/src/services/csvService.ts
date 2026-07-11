import { parse } from "csv-parse/sync";
import { RawCsvRow } from "../types/crm";

export class CsvParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CsvParseError";
  }
}

/**
 * Parses a CSV file buffer into an array of row objects.
 * Column names are NOT assumed to be fixed — whatever headers
 * exist in the file become the object keys, and the AI layer
 * is responsible for mapping them to CRM fields.
 */
export function parseCsvBuffer(buffer: Buffer): RawCsvRow[] {
  let records: RawCsvRow[];

  try {
    records = parse(buffer, {
      columns: (header: string[]) => header.map((h) => h.trim()),
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
      bom: true,
    }) as RawCsvRow[];
  } catch (err) {
    throw new CsvParseError(
      `Failed to parse CSV file: ${err instanceof Error ? err.message : "unknown error"}`
    );
  }

  if (records.length === 0) {
    throw new CsvParseError("CSV file contains no data rows");
  }

  // Drop rows that are entirely empty (all values blank)
  return records.filter((row) =>
    Object.values(row).some((value) => value && value.trim().length > 0)
  );
}