"use client";

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleTitle: "Lecturers" | "Students";
  onImport: () => void;
}

export function BulkImportDialog({
  open,
  onOpenChange,
  roleTitle,
  onImport,
}: BulkImportDialogProps) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader className="px-2 pt-2">
          <ResponsiveDialogTitle>Bulk Import {roleTitle}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            Upload a standard CSV file containing{" "}
            <code className="text-primary font-mono">firstName</code>,{" "}
            <code className="text-primary font-mono">lastName</code>, and{" "}
            <code className="text-primary font-mono">email</code> headers.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <div className="px-2 mt-2">
          <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-muted/10 hover:bg-muted/40 text-popover-foreground/80 transition-colors cursor-pointer">
            <Upload className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm font-medium">
              Click to upload or drag & drop CSV
            </p>
            <p className="text-xs mt-1">Supports UTF-8 CSV files up to 5MB</p>
          </div>
        </div>

        <ResponsiveDialogFooter className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-foreground"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => {
              onImport();
              onOpenChange(false);
            }}
          >
            Process Import
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
