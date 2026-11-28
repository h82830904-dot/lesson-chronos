"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Download, FileDown, Printer } from "lucide-react";
import { Lesson } from "@/lib/types";
import { downloadMarkdown, lessonToMarkdown } from "@/lib/export";

interface ExportMenuProps {
  lesson: Lesson;
}

export function ExportMenu({ lesson }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(lessonToMarkdown(lesson));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handlePrintPdf = () => {
    setOpen(false);
    window.print();
  };

  const handleDownloadMd = () => {
    setOpen(false);
    downloadMarkdown(lesson);
  };

  return (
    <div className="no-print relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        data-testid="export-menu-btn"
        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:opacity-80 cursor-pointer"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-color)",
        }}
      >
        <FileDown className="h-4 w-4" />
        <span>Экспорт</span>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-20"
            onClick={() => setOpen(false)}
          />
          <div
            className="absolute right-0 z-30 mt-2 w-56 rounded-xl border p-1.5 shadow-lg"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          >
            <button
              type="button"
              onClick={handlePrintPdf}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:opacity-80 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Экспорт в PDF (Печать)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMd}
              data-testid="export-md-download"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:opacity-80 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Скачать Markdown (.md)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              data-testid="export-md-copy"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:opacity-80 cursor-pointer"
            >
              {copied ? (
                <Check
                  className="h-4 w-4"
                  style={{ color: "var(--success)" }}
                />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copied ? "Скопировано!" : "Копировать Markdown"}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
