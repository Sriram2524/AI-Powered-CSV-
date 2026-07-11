import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the Gemini SDK before importing the service that uses it
const mockGenerateContent = vi.hoisted(() => vi.fn());

vi.mock("@google/generative-ai", () => {
  return {
    GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
      getGenerativeModel: vi.fn().mockReturnValue({
        generateContent: mockGenerateContent,
      }),
    })),
  };
});

vi.mock("../src/config/env", () => ({
  env: {
    geminiApiKey: "test-key",
    geminiModel: "gemini-1.5-flash",
    aiBatchSize: 2,
    aiMaxRetries: 2,
  },
}));

import { extractCrmRecordsWithAi, AiExtractionError } from "../src/services/aiService";

describe("extractCrmRecordsWithAi", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
  });

  it("parses a valid JSON array response from the model", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: {
        text: () =>
          JSON.stringify([
            { name: "John Doe", email: "john@example.com", crm_status: "GOOD_LEAD_FOLLOW_UP" },
          ]),
      },
    });

    const result = await extractCrmRecordsWithAi([
      { Name: "John Doe", Email: "john@example.com" },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].email).toBe("john@example.com");
  });

  it("strips markdown fences if the model wraps its JSON response", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: {
        text: () =>
          "```json\n" + JSON.stringify([{ name: "Jane", email: "jane@example.com" }]) + "\n```",
      },
    });

    const result = await extractCrmRecordsWithAi([{ Name: "Jane" }]);
    expect(result[0].name).toBe("Jane");
  });

  it("splits rows across multiple batches according to AI_BATCH_SIZE", async () => {
    mockGenerateContent
      .mockResolvedValueOnce({
        response: { text: () => JSON.stringify([{ name: "A" }, { name: "B" }]) },
      })
      .mockResolvedValueOnce({
        response: { text: () => JSON.stringify([{ name: "C" }]) },
      });

    const rows = [{ Name: "A" }, { Name: "B" }, { Name: "C" }];
    const result = await extractCrmRecordsWithAi(rows);

    expect(mockGenerateContent).toHaveBeenCalledTimes(2); // batch size 2 -> 2 batches for 3 rows
    expect(result).toHaveLength(3);
  });

  it("retries on failure and eventually throws AiExtractionError after exhausting retries", async () => {
    mockGenerateContent.mockRejectedValue(new Error("network error"));

    await expect(extractCrmRecordsWithAi([{ Name: "Fail" }])).rejects.toThrow(
      AiExtractionError
    );
    expect(mockGenerateContent).toHaveBeenCalledTimes(2); // aiMaxRetries = 2 in mock env
  });

  it("throws AiExtractionError if the model returns a non-array JSON value", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => JSON.stringify({ not: "an array" }) },
    });

    await expect(extractCrmRecordsWithAi([{ Name: "X" }])).rejects.toThrow(
      AiExtractionError
    );
  });
});