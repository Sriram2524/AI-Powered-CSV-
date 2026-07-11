/**
 * Splits an array of records into fixed-size batches.
 * Used to keep AI prompt payloads small and within token limits.
 */
export function splitIntoBatches<T>(records: T[], batchSize: number): T[][] {
  if (batchSize <= 0) {
    throw new Error("batchSize must be greater than 0");
  }

  const batches: T[][] = [];
  for (let i = 0; i < records.length; i += batchSize) {
    batches.push(records.slice(i, i + batchSize));
  }
  return batches;
}