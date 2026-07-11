"use client";

import { useState } from "react";
import { FileSpreadsheet, RefreshCcw } from "lucide-react";
import { FileDropzone } from "@/components/FileDropzone";
import { CsvPreviewTable } from "@/components/CsvPreviewTable";
import { LoadingState } from "@/components/LoadingState";
import { ImportSummary } from "@/components/ImportSummary";
import { ResultTable } from "@/components/ResultTable";
import { Button } from "@/components/ui/Button";
import { parseCsvFile } from "@/lib/csvParser";
import { importCsv, ApiError } from "@/lib/api";
import { ImportResult, RawCsvRow } from "@/types/crm";

type Step = "upload" | "preview" | "processing" | "result";

export default function HomePage() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<RawCsvRow[]>([]);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelected(selectedFile: File) {
    setError(null);
    try {
      const parsed = await parseCsvFile(selectedFile);
      setFile(selectedFile);
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't read that file.");
    }
  }

  async function handleConfirm() {
    if (!file) return;
    setStep("processing");
    setError(null);
    try {
      const importResult = await importCsv(file);
      setResult(importResult);
      setStep("result");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong during import.");
      setStep("preview");
    }
  }

  function handleReset() {
    setStep("upload");
    setFile(null);
    setHeaders([]);
    setRows([]);
    setResult(null);
    setError(null);
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-16">
      {/* Hero */}
      <header className="mb-12 animate-fade-up text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 font-mono text-xs uppercase tracking-wider text-mist">
          <FileSpreadsheet size={14} className="text-teal" />
          GrowEasy CSV Importer
        </span>
        <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-paper sm:text-5xl">
          Any spreadsheet in.
          <br />
          <span className="text-teal">Clean leads out.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-mist">
          Upload a CSV from anywhere — Facebook, Google Ads, a manual export, your own
          spreadsheet — and let AI map it into the GrowEasy CRM format automatically.
        </p>
        <a
          href="/sample-leads.csv"
          download
          className="mt-4 inline-block font-mono text-xs text-mist underline decoration-line underline-offset-4 hover:text-teal hover:decoration-teal"
        >
          Don&apos;t have a CSV handy? Download a sample file to try
        </a>
      </header>

      {/* Step indicator */}
      <div className="mb-8 flex items-center justify-center gap-2 font-mono text-xs text-mist">
        {(["upload", "preview", "processing", "result"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                step === s
                  ? "border-teal text-teal"
                  : i < ["upload", "preview", "processing", "result"].indexOf(step)
                  ? "border-teal/40 bg-teal/10 text-teal/70"
                  : "border-line text-mist"
              }`}
            >
              {i + 1}
            </span>
            {i < 3 && <span className="h-px w-6 bg-line" />}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-6 animate-fade-up rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 font-mono text-sm text-coral">
          {error}
        </div>
      )}

      {/* Step content */}
      {step === "upload" && (
        <FileDropzone onFileSelected={handleFileSelected} />
      )}

      {step === "preview" && (
        <div className="space-y-6">
          <CsvPreviewTable headers={headers} rows={rows} />
          <div className="flex items-center justify-between">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 font-mono text-xs text-mist hover:text-paper"
            >
              <RefreshCcw size={14} />
              Choose a different file
            </button>
            <Button onClick={handleConfirm}>Confirm Import</Button>
          </div>
        </div>
      )}

      {step === "processing" && <LoadingState rawHeaders={headers} />}

      {step === "result" && result && (
        <div className="space-y-6">
          <ImportSummary result={result} />
          <ResultTable records={result.records} skippedRecords={result.skippedRecords} />
          <div className="flex justify-center pt-2">
            <Button variant="ghost" icon={<RefreshCcw size={16} />} onClick={handleReset}>
              Import another file
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}