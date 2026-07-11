import dotenv from "dotenv";

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",

  aiProvider: (process.env.AI_PROVIDER ?? "gemini") as "gemini",
  geminiApiKey: required("GEMINI_API_KEY"),
  geminiModel: process.env.GEMINI_MODEL ?? "gemini-3.5-flash",

  aiBatchSize: Number(process.env.AI_BATCH_SIZE ?? 20),
  aiMaxRetries: Number(process.env.AI_MAX_RETRIES ?? 3),

  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB ?? 10),
};