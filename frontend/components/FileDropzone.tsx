"use client";

import { useCallback, useRef, useState } from "react";
import { UploadCloud, FileSpreadsheet } from "lucide-react";

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
  isBusy?: boolean;
}

export function FileDropzone({ onFileSelected, isBusy }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".csv")) {
        setError("That doesn't look like a CSV file. Try a .csv export instead.");
        return;
      }
      setError(null);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`group relative cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed px-8 py-16 text-center transition-all duration-300 ${
          isDragging
            ? "border-teal bg-teal/5 scale-[1.01]"
            : "border-line bg-surface/50 hover:border-teal/50 hover:bg-surface"
        } ${isBusy ? "pointer-events-none opacity-50" : ""}`}
      >
        {/* Ambient floating column-label atmosphere */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.08]">
          {["name", "email", "phone", "city", "status", "source"].map((label, i) => (
            <span
              key={label}
              className="absolute font-mono text-sm text-teal"
              style={{
                top: `${15 + i * 14}%`,
                left: i % 2 === 0 ? "6%" : "78%",
                animation: `fade-up 3s ease-in-out ${i * 0.4}s infinite alternate`,
              }}
            >
              {label}
            </span>
          ))}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <div className="relative flex flex-col items-center gap-4">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border transition-all duration-300 ${
              isDragging
                ? "border-teal bg-teal/10 text-teal"
                : "border-line bg-surface-raised text-mist group-hover:text-teal group-hover:border-teal/50"
            }`}
          >
            {isDragging ? <FileSpreadsheet size={28} /> : <UploadCloud size={28} />}
          </div>

          <div>
            <p className="font-display text-lg font-semibold text-paper">
              {isDragging ? "Drop it right here" : "Drag your CSV in, or click to browse"}
            </p>
            <p className="mt-1 text-sm text-mist">
              Facebook exports, Google Ads exports, real estate CRM sheets — any layout works.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-3 animate-fade-up font-mono text-sm text-coral">{error}</p>
      )}
    </div>
  );
}