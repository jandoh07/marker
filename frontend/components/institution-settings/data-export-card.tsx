"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useExportInstitutionData } from "@/hooks/use-institution";
import {
  Download,
  FileJson,
  FileSpreadsheet,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export function DataExportCard() {
  const [format, setFormat] = useState<"json" | "csv">("json");
  const { exportData, isExporting } = useExportInstitutionData();

  const handleExport = () => {
    exportData(format);
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Download className="h-5 w-5 text-primary" />
          <CardTitle>Institution Data Export</CardTitle>
        </div>
        <CardDescription>
          Export a complete, comprehensive archive of your institution&apos;s
          records, courses, users, and academic activities.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="rounded-lg border bg-muted/10 p-3.5 space-y-2 text-xs text-card-foreground">
          <div className="flex items-center gap-2 font-medium text-sm">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Archive Contents & Privacy
          </div>
          <p>
            Your export will include: Students, Lecturers, Administrators,
            Academic Terms, Courses, Course Offerings, Enrollments, Learning
            Resources, Assignments, Submissions, Quizzes, and Attempts.
          </p>
          <p className="text-card-foreground/80">
            For security, sensitive credentials such as password hashes and
            active session tokens are permanently excluded from exports.
          </p>
        </div>

        <div>
          <label className="text-sm font-medium mb-2.5 block">
            Archive Format
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormat("json")}
              disabled={isExporting}
              className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-all cursor-pointer ${
                format === "json"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-input hover:bg-muted/50"
              }`}
            >
              <FileJson
                className={`h-5 w-5 mt-0.5 shrink-0 ${
                  format === "json" ? "text-primary" : "text-card-foreground/70"
                }`}
              />
              <div>
                <div className="font-medium text-sm">JSON Archive (.zip)</div>
                <div className="text-xs text-card-foreground/70 mt-0.5">
                  Structured JSON files ideal for programmatic migrations and
                  backups.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormat("csv")}
              disabled={isExporting}
              className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-all cursor-pointer ${
                format === "csv"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-input hover:bg-muted/50"
              }`}
            >
              <FileSpreadsheet
                className={`h-5 w-5 mt-0.5 shrink-0 ${
                  format === "csv" ? "text-primary" : "text-card-foreground/70"
                }`}
              />
              <div>
                <div className="font-medium text-sm">
                  CSV Spreadsheets (.zip)
                </div>
                <div className="text-xs text-card-foreground/70 mt-0.5">
                  Tabular CSV sheets formatted for opening in Excel or Google
                  Sheets.
                </div>
              </div>
            </button>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-end gap-3 bg-muted/20">
        <Button
          type="button"
          size="sm"
          disabled={isExporting}
          onClick={handleExport}
          className="cursor-pointer"
        >
          {isExporting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating Archive...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              Download {format.toUpperCase()} Export
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
