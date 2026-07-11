import { describe, it, expect } from "vitest";
import { parseCsvBuffer, CsvParseError } from "../src/services/csvService";

describe("parseCsvBuffer", () => {
  it("parses a simple CSV into row objects", () => {
    const csv = "Name,Email\nJohn Doe,john@example.com\nJane Doe,jane@example.com";
    const rows = parseCsvBuffer(Buffer.from(csv));

    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({ Name: "John Doe", Email: "john@example.com" });
  });

  it("throws CsvParseError for empty files", () => {
    expect(() => parseCsvBuffer(Buffer.from(""))).toThrow(CsvParseError);
  });

  it("handles arbitrary/unknown column names without assuming a fixed schema", () => {
    const csv = "Lead Full Name,Contact Number,Source Campaign\nJohn,9876543210,FB Ad";
    const rows = parseCsvBuffer(Buffer.from(csv));

    expect(rows[0]).toHaveProperty("Lead Full Name", "John");
    expect(rows[0]).toHaveProperty("Contact Number", "9876543210");
  });

  it("filters out fully empty rows", () => {
    const csv = "Name,Email\nJohn,john@example.com\n,\n";
    const rows = parseCsvBuffer(Buffer.from(csv));

    expect(rows).toHaveLength(1);
  });
});