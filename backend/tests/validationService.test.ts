import { describe, it, expect } from "vitest";
import { validateAndFilterRecords } from "../src/services/validationService";

describe("validateAndFilterRecords", () => {
  it("keeps records with a valid email", () => {
    const { validRecords, skippedRecords } = validateAndFilterRecords(
      [{ name: "John", email: "john@example.com" }],
      0
    );
    expect(validRecords).toHaveLength(1);
    expect(skippedRecords).toHaveLength(0);
  });

  it("skips records with neither email nor mobile", () => {
    const { validRecords, skippedRecords } = validateAndFilterRecords(
      [{ name: "No Contact Info" }],
      0
    );
    expect(validRecords).toHaveLength(0);
    expect(skippedRecords).toHaveLength(1);
    expect(skippedRecords[0].reason).toMatch(/No email or mobile/);
  });

  it("blanks out invalid crm_status values instead of rejecting the record", () => {
    const { validRecords } = validateAndFilterRecords(
      [{ email: "a@b.com", crm_status: "NOT_A_REAL_STATUS" as never }],
      0
    );
    expect(validRecords[0].crm_status).toBe("");
  });

  it("blanks out unparseable created_at values", () => {
    const { validRecords } = validateAndFilterRecords(
      [{ email: "a@b.com", created_at: "not-a-date" }],
      0
    );
    expect(validRecords[0].created_at).toBe("");
  });

  it("assigns correct row numbers accounting for offset", () => {
    const { skippedRecords } = validateAndFilterRecords(
      [{ name: "No contact" }],
      5
    );
    expect(skippedRecords[0].row).toBe(6);
  });
});