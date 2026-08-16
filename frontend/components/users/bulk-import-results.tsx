"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import type { BulkUploadResult } from "@marker/shared";

interface BulkImportResultsProps {
  result: BulkUploadResult;
  roleTitle: "Lecturers" | "Students";
}

type TabType = "summary" | "created" | "duplicates" | "errors";

export function BulkImportResults({
  result,
  roleTitle,
}: BulkImportResultsProps) {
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
          <p className="text-[11px] mt-0.5">Accounts created</p>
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
          <span>Duplicates ({result.duplicates.length})</span>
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

      {/* Tab Contents */}
      {activeTab === "summary" && (
        <div className="space-y-3">
          {result.duplicates.length === 0 && result.errors.length === 0 ? (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-300">
                  All records imported successfully!
                </p>
                <p className="text-xs text-emerald-400/80 mt-1">
                  All {result.created.length} {roleTitle.toLowerCase()} from the
                  CSV have been processed and added to your institution.
                </p>
              </div>
            </div>
          ) : (
            <p className="font-semibold text-sm text-white/80">
              Processed {totalProcessed} total records
            </p>
          )}

          {/* Quick preview of duplicates / errors if present */}
          {result.duplicates.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Duplicate Records ({result.duplicates.length})
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("duplicates")}
                  className="text-primary hover:underline text-xs cursor-pointer"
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
                    <div className="min-w-0">
                      <span className="font-medium text-foreground">
                        {dup.data.firstName} {dup.data.lastName}
                      </span>
                      <span className="text-muted-foreground ml-2">
                        (
                        {dup.data.email || dup.data.schoolId || "No identifier"}
                        )
                      </span>
                    </div>
                    <span className="text-[11px] text-amber-400 shrink-0 font-medium">
                      {dup.reason}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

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

      {/* Created Users Tab */}
      {activeTab === "created" && (
        <div className="space-y-2">
          {result.created.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              No new users were created.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {result.created.map((user, idx) => (
                <div
                  key={user.id || `created-${idx}`}
                  className="p-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0 truncate">
                      <p className="font-medium truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-[11px] text-popover-foreground/60 truncate font-mono">
                        {user.email || "No email"}
                      </p>
                    </div>
                  </div>
                  {user.schoolId && (
                    <span className="px-2 py-0.5 rounded-md bg-green-500/15 text-[11px] font-mono shrink-0">
                      {user.schoolId}
                    </span>
                  )}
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
              No duplicates found.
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
                      <span className="font-semibold">
                        {dup.data.firstName} {dup.data.lastName}
                      </span>
                    </div>
                    <span className="text-[11px] text-amber-300 font-medium">
                      Duplicate
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-amber-500/20 p-2 rounded-lg border border-amber-500/20">
                    <div>
                      <span>Email: </span>
                      <span className="font-mono text-popover-foreground/60 font-medium">
                        {dup.data.email || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span>School ID: </span>
                      <span className="font-mono text-popover-foreground/60 font-medium">
                        {dup.data.schoolId || "N/A"}
                      </span>
                    </div>
                  </div>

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
                            <span key={k} className="">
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
