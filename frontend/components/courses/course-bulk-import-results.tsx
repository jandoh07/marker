"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import type { CourseBulkUploadResult } from "@marker/shared";

interface CourseBulkImportResultsProps {
  result: CourseBulkUploadResult;
}

type TabType = "summary" | "created" | "duplicates" | "errors";

export function CourseBulkImportResults({
  result,
}: CourseBulkImportResultsProps) {
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    if (result.errors.length > 0) return "errors";
    if (result.duplicates.length > 0) return "duplicates";
    return "summary";
  });

  const totalProcessed =
    result.created.length + result.duplicates.length + result.errors.length;

  return (
    <div className="px-2 mt-2 space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
      {/* Metric Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("created")}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeTab === "created"
              ? "bg-emerald-500/80 border-emerald-500/80 text-white shadow-xs"
              : "border-emerald-500/30 bg-emerald-500/40 hover:bg-emerald-500/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Created</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold mt-1">{result.created.length}</p>
          <p className="text-[11px] mt-0.5">Courses added</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("duplicates")}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeTab === "duplicates"
              ? "border-amber-500/80 bg-amber-500/70 shadow-xs text-white"
              : "border-amber-500/30 bg-amber-500/40 hover:bg-amber-500/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Duplicates</span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold mt-1">{result.duplicates.length}</p>
          <p className="text-[11px] mt-0.5">Skipped existing</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("errors")}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeTab === "errors"
              ? "border-destructive/80 bg-destructive/70 text-white shadow-xs"
              : "border-destructive/30 bg-destructive/40 hover:bg-destructive/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Errors</span>
            <XCircle className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold mt-1">{result.errors.length}</p>
          <p className="text-[11px] mt-0.5">Failed rows</p>
        </button>
      </div>

      {/* Nav Pill Tabs */}
      <div className="flex items-center gap-1.5 border-b border-border pb-2 overflow-x-auto custom-scrollbar text-xs">
        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
            activeTab === "summary"
              ? "bg-primary text-primary-foreground"
              : "bg-muted/40 hover:bg-muted/70 text-foreground/80"
          }`}
        >
          Overview ({totalProcessed})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("created")}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "created"
              ? "bg-emerald-500 text-white"
              : "bg-muted/40 hover:bg-muted/70 text-foreground/80"
          }`}
        >
          Created ({result.created.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("duplicates")}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "duplicates"
              ? "bg-amber-500/80 text-white"
              : "bg-muted/40 hover:bg-muted/70 text-foreground/80"
          }`}
        >
          Duplicates ({result.duplicates.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("errors")}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "errors"
              ? "bg-destructive/80 text-white"
              : "bg-muted/40 hover:bg-muted/70 text-foreground/80"
          }`}
        >
          Errors ({result.errors.length})
        </button>
      </div>

      {/* Overview Tab Content */}
      {activeTab === "summary" && (
        <div className="space-y-3">
          {result.duplicates.length === 0 && result.errors.length === 0 ? (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-300">
                  All courses imported successfully!
                </p>
                <p className="text-xs text-emerald-400/80 mt-1">
                  All {result.created.length} courses from the CSV have been processed and added to your catalog.
                </p>
              </div>
            </div>
          ) : (
            <p className="font-semibold text-sm text-popover-foreground/90">
              Processed {totalProcessed} total rows from dataset
            </p>
          )}

          {/* Duplicates Quick Preview */}
          {result.duplicates.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Duplicate Courses ({result.duplicates.length})
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("duplicates")}
                  className="text-amber-400 hover:underline text-xs cursor-pointer"
                >
                  View all
                </button>
              </div>
              <div className="space-y-1.5">
                {result.duplicates.slice(0, 3).map((dup, idx) => (
                  <div
                    key={`summary-dup-${idx}`}
                    className="p-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 text-xs flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold text-[11px]">
                        {dup.data.code}
                      </span>
                      <span className="font-medium truncate">{dup.data.name}</span>
                    </div>
                    <span className="text-[11px] text-amber-400 shrink-0 font-medium">
                      {dup.reason}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Errors Quick Preview */}
          {result.errors.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-destructive flex items-center gap-1.5">
                  <XCircle className="h-3.5 w-3.5" />
                  Row Errors ({result.errors.length})
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("errors")}
                  className="text-destructive hover:underline text-xs cursor-pointer"
                >
                  View all
                </button>
              </div>
              <div className="space-y-1.5">
                {result.errors.slice(0, 3).map((err, idx) => (
                  <div
                    key={`summary-err-${idx}`}
                    className="p-2.5 rounded-lg border border-destructive/30 bg-destructive/60 text-white text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Row #{err.row}</span>
                    </div>
                    <p className="text-[11px]">{err.messages.join("; ")}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Created Courses Tab */}
      {activeTab === "created" && (
        <div className="space-y-2">
          {result.created.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              No new courses were created.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {result.created.map((course, idx) => (
                <div
                  key={course.id || `created-${idx}`}
                  className="p-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BookOpen className="h-4 w-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0 truncate">
                      <p className="font-medium truncate">{course.name}</p>
                      {course.description && (
                        <p className="text-[11px] text-popover-foreground/60 truncate">
                          {course.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-mono text-[11px] font-semibold shrink-0">
                    {course.code}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Duplicates Tab */}
      {activeTab === "duplicates" && (
        <div className="space-y-2">
          {result.duplicates.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              No duplicate courses found.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {result.duplicates.map((dup, idx) => (
                <div
                  key={`dup-${idx}`}
                  className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-semibold text-[11px]">
                        Row #{dup.row}
                      </span>
                      <span className="font-semibold">{dup.data.name}</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">
                      {dup.data.code}
                    </span>
                  </div>

                  {dup.data.description && (
                    <p className="text-[11px] text-popover-foreground/70 bg-amber-500/20 p-2 rounded-lg border border-amber-500/20">
                      {dup.data.description}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-amber-400 text-[11px]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{dup.reason}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Errors Tab */}
      {activeTab === "errors" && (
        <div className="space-y-2">
          {result.errors.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              No errors found.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {result.errors.map((err, idx) => (
                <div
                  key={`err-${idx}`}
                  className="p-3 rounded-xl border border-destructive/30 bg-destructive/60 text-white text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-lg font-semibold text-[11px] bg-popover-foreground/10">
                      Row #{err.row}
                    </span>
                    <span className="text-[11px] font-medium bg-popover-foreground/10 px-2 py-0.5 rounded-lg">
                      Failed Validation
                    </span>
                  </div>

                  {/* Submitted row preview */}
                  {Object.keys(err.data).length > 0 && (
                    <div className="bg-popover-foreground/10 p-2 rounded-lg border border-destructive/20 text-[11px] space-y-1">
                      <span className="font-medium block">Row Data:</span>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono font-semibold">
                        {Object.entries(err.data)
                          .filter(
                            ([_, v]) =>
                              v !== undefined && v !== null && v !== "",
                          )
                          .map(([k, v]) => (
                            <span key={k}>
                              <span>{k}:</span> {String(v)}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Error messages */}
                  <div className="space-y-1 pt-1">
                    {err.messages.map((msg, mIdx) => (
                      <div
                        key={`msg-${mIdx}`}
                        className="flex items-start gap-1.5 text-[11px]"
                      >
                        <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>{msg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
