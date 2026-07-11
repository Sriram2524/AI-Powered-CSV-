import Papa from "papaparse";
import { RawCsvRow } from "@/types/crm";

export interface ParsedCsv {
  headers: string[];
  rows: RawCsvRow[];
}

/**
 * Parses a File into headers + row objects entirely in the browser,
 * purely for the Step 2 preview table. No data leaves the client here —
 * the AI call only happens after the user clicks Confirm Import.
 */
export function parseCsvFile(file: File): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawCsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        const headers = results.meta.fields ?? [];
        if (headers.length === 0) {
          reject(new Error("Couldn't find any columns in this file."));
          return;
        }
        resolve({ headers, rows: results.data });
      },
      error: (err: Error) => reject(err),
    });
  });
}