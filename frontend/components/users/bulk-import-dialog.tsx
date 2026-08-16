"use client";

import { useState, useRef } from "react";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X, RotateCcw } from "lucide-react";
import type { BulkUploadResult } from "@marker/shared";
import { BulkImportResults } from "./bulk-import-results";

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleTitle: "Lecturers" | "Students";
  onImport: (
    file: File,
  ) =>
    | Promise<BulkUploadResult | { data: BulkUploadResult } | void>
    | BulkUploadResult
    | void;
}

export function BulkImportDialog({
  open,
  onOpenChange,
  roleTitle,
  onImport,
}: BulkImportDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BulkUploadResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith(".csv")) {
        setError("Please select a valid CSV file.");
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.name.endsWith(".csv")) {
        setError("Please drop a valid CSV file.");
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleProcessImport = async () => {
    if (!selectedFile) {
      setError("Please select a CSV file to import.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      const res = await onImport(selectedFile);

      let uploadResult: BulkUploadResult | null = null;
      if (res && typeof res === "object") {
        if (
          "created" in res &&
          Array.isArray((res as BulkUploadResult).created)
        ) {
          uploadResult = res as BulkUploadResult;
        } else if (
          "data" in res &&
          res.data &&
          typeof res.data === "object" &&
          "created" in res.data
        ) {
          uploadResult = res.data as BulkUploadResult;
        }
      }

      if (uploadResult) {
        setResult(uploadResult);
      } else {
        handleClose(false);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to import CSV dataset.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setError(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      handleReset();
    }
    onOpenChange(nextOpen);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={handleClose}>
      <ResponsiveDialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <ResponsiveDialogHeader className="px-2 pt-2 shrink-0">
          <ResponsiveDialogTitle>
            {result
              ? `Import Summary - ${roleTitle}`
              : `Bulk Import ${roleTitle}`}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            {result
              ? `Processing finished for "${selectedFile?.name ?? "dataset"}". Review created records, duplicates, and errors below.`
              : `Upload a standard CSV file containing firstName, lastName, and email headers.`}
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        {!result ? (
          <div className="px-2 mt-2 space-y-3 overflow-y-auto custom-scrollbar">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv"
              className="hidden"
            />

            {!selectedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-muted/10 hover:bg-muted/30 text-popover-foreground/80 transition-colors cursor-pointer"
              >
                <Upload className="h-8 w-8 mx-auto mb-2 text-popover-foreground/70" />
                <p className="text-sm font-medium text-popover-foreground">
                  Click to upload or drag & drop CSV
                </p>
                <p className="text-xs text-popover-foreground/70 mt-1">
                  Supports UTF-8 CSV files up to 5MB
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-popover-foreground/10">
                <div className="flex items-center gap-3">
                  <FileText className="h-6 w-6 text-primary" />
                  <div>
                    <p className="text-sm font-medium truncate max-w-60 sm:max-w-96">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-popover-foreground/70">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            {error && (
              <p className="text-xs text-destructive bg-destructive/10 rounded-lg p-2.5">
                {error}
              </p>
            )}
          </div>
        ) : (
          <BulkImportResults result={result} roleTitle={roleTitle} />
        )}

        <ResponsiveDialogFooter className="mt-4 pt-2 border-t border-border shrink-0 flex flex-row items-center justify-between sm:justify-between gap-2">
          {!result ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleClose(false)}
                disabled={isSubmitting}
                className="text-foreground"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleProcessImport}
                disabled={!selectedFile || isSubmitting}
              >
                {isSubmitting ? "Processing..." : "Process Import"}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="text-foreground flex items-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Import Another
              </Button>
              <Button size="sm" onClick={() => handleClose(false)}>
                Done
              </Button>
            </>
          )}
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

