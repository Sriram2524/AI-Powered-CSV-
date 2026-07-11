import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { splitIntoBatches } from "../utils/batchSplitter";
import {
  CRM_FIELDS,
  CRM_STATUS_VALUES,
  DATA_SOURCE_VALUES,
  CrmRecord,
  RawCsvRow,
} from "../types/crm";

const genAI = new GoogleGenerativeAI(env.geminiApiKey);

export class AiExtractionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiExtractionError";
  }
}

function buildPrompt(batch: RawCsvRow[]): string {
  return `You are a data-mapping engine for a CRM system called GrowEasy.

You will receive a JSON array of raw CSV rows. Column names are NOT fixed and vary
between files (Facebook Lead Exports, Google Ads Exports, real estate CRM exports,
manual spreadsheets, etc). Your job is to map each row's available fields into the
GrowEasy CRM schema below, using your best judgement for ambiguous or differently
named columns (e.g. "Phone", "Contact No", "Mobile" all mean mobile number).

CRM SCHEMA (return exactly these keys for every record, in this order):
${CRM_FIELDS.join(", ")}

RULES:
1. crm_status must be exactly one of: ${CRM_STATUS_VALUES.join(", ")}. If nothing matches confidently, use "".
2. data_source must be exactly one of: ${DATA_SOURCE_VALUES.join(", ")}. If nothing matches confidently, use "".
3. created_at must be a value parseable by JavaScript's new Date(created_at). If no date is present, use "".
4. Put remarks, follow-up notes, extra comments, EXTRA emails, and EXTRA phone numbers into crm_note.
   - If multiple emails exist in a row, use the first as "email" and append the rest to crm_note.
   - If multiple mobile numbers exist in a row, use the first as "mobile_without_country_code" and append the rest to crm_note.
5. Keep every record as a single flat JSON object — no nested objects, no embedded newlines in string values (use \\n if unavoidable).
6. If a row has NEITHER an email NOR a mobile number anywhere in it, still return it, but set both "email" and "mobile_without_country_code" to "" — the backend will filter it out.
7. Do not invent data that is not present or reasonably inferable from the row.
8. Return ONLY a valid JSON array of objects. No markdown fences, no commentary, no preamble.

RAW ROWS:
${JSON.stringify(batch)}
`;
}

function extractJsonArray(text: string): unknown[] {
  const cleaned = text.trim().replace(/^```json\s*|```$/g, "").trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) {
    throw new AiExtractionError("AI response was not a JSON array");
  }
  return parsed;
}

async function callGeminiWithRetry(
  prompt: string,
  attempt = 1
): Promise<unknown[]> {
  const model = genAI.getGenerativeModel({
    model: env.geminiModel,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.1,
    },
  });

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return extractJsonArray(text);
  } catch (err) {
    if (attempt >= env.aiMaxRetries) {
      throw new AiExtractionError(
        `AI extraction failed after ${attempt} attempts: ${
          err instanceof Error ? err.message : "unknown error"
        }`
      );
    }
    const backoffMs = 500 * attempt;
    logger.warn(
      `AI batch attempt ${attempt} failed, retrying in ${backoffMs}ms`,
      err
    );
    await new Promise((resolve) => setTimeout(resolve, backoffMs));
    return callGeminiWithRetry(prompt, attempt + 1);
  }
}

/**
 * Sends raw CSV rows to the AI model in batches and returns
 * partial CRM records (unvalidated — validationService applies rules after this).
 */
export async function extractCrmRecordsWithAi(
  rows: RawCsvRow[]
): Promise<Partial<CrmRecord>[]> {
  const batches = splitIntoBatches(rows, env.aiBatchSize);
  logger.info(`Processing ${rows.length} rows in ${batches.length} batch(es)`);

  const results: Partial<CrmRecord>[] = [];

  for (const [index, batch] of batches.entries()) {
    logger.info(`Sending batch ${index + 1}/${batches.length} to AI`);
    const prompt = buildPrompt(batch);
    const batchResult = await callGeminiWithRetry(prompt);
    results.push(...(batchResult as Partial<CrmRecord>[]));
  }

  return results;
}