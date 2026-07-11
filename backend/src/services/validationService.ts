import {
  CRM_STATUS_VALUES,
  DATA_SOURCE_VALUES,
  CrmRecord,
  SkippedRecord,
} from "../types/crm";

interface ValidationOutcome {
  validRecords: CrmRecord[];
  skippedRecords: SkippedRecord[];
}

/**
 * Applies the assignment's AI extraction rules as a hard backend guarantee,
 * in case the model returns something slightly off-spec:
 *  - crm_status / data_source must be from the allowed enum, else blanked
 *  - created_at must be parseable by `new Date()`, else blanked
 *  - records with neither email nor mobile are skipped
 */
export function validateAndFilterRecords(
  records: Partial<CrmRecord>[],
  startRowOffset: number
): ValidationOutcome {
  const validRecords: CrmRecord[] = [];
  const skippedRecords: SkippedRecord[] = [];

  records.forEach((record, index) => {
    const rowNumber = startRowOffset + index + 1;

    const email = (record.email ?? "").trim();
    const mobile = (record.mobile_without_country_code ?? "").trim();

    if (!email && !mobile) {
      skippedRecords.push({
        row: rowNumber,
        reason: "No email or mobile number found",
        rawData: record as Record<string, string>,
      });
      return;
    }

    const crmStatus = CRM_STATUS_VALUES.includes(
      record.crm_status as (typeof CRM_STATUS_VALUES)[number]
    )
      ? (record.crm_status as CrmRecord["crm_status"])
      : "";

    const dataSource = DATA_SOURCE_VALUES.includes(
      record.data_source as (typeof DATA_SOURCE_VALUES)[number]
    )
      ? (record.data_source as CrmRecord["data_source"])
      : "";

    const createdAt =
      record.created_at && !Number.isNaN(new Date(record.created_at).getTime())
        ? record.created_at
        : "";

    validRecords.push({
      created_at: createdAt,
      name: record.name ?? "",
      email,
      country_code: record.country_code ?? "",
      mobile_without_country_code: mobile,
      company: record.company ?? "",
      city: record.city ?? "",
      state: record.state ?? "",
      country: record.country ?? "",
      lead_owner: record.lead_owner ?? "",
      crm_status: crmStatus,
      crm_note: record.crm_note ?? "",
      data_source: dataSource,
      possession_time: record.possession_time ?? "",
      description: record.description ?? "",
    });
  });

  return { validRecords, skippedRecords };
}