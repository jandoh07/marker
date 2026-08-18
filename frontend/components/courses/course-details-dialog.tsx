"use client";

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { BookOpen, Calendar, Hash, FileText, Pencil } from "lucide-react";
import type { Course } from "@marker/shared";

interface CourseDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onEdit: (course: Course) => void;
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function CourseDetailsDialog({
  open,
  onOpenChange,
  course,
  onEdit,
}: CourseDetailsDialogProps) {
  if (!course) return null;

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="p-0 pb-4 overflow-hidden">
        <div>
          <div className="flex items-center gap-4 p-4 pt-6 mb-4 md:border-b md:border-popover-foreground/20 md:bg-popover-foreground/10">
            <div className="h-14 w-14 rounded-2xl bg-popover-foreground/10 border border-popover-foreground/20 flex items-center justify-center shrink-0">
              <BookOpen className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-popover-foreground mt-1">
              {course.name}
            </h3>
          </div>

          <div className="space-y-4 text-sm text-popover-foreground px-5">
            <div className="flex items-start gap-3">
              <FileText className="h-4 w-4 text-popover-foreground/70 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-popover-foreground/70 uppercase tracking-wider mb-1">
                  Description
                </p>
                <p className="text-sm leading-relaxed text-popover-foreground/90 whitespace-pre-wrap">
                  {course.description ||
                    "No description provided for this course."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/50">
              <div className="flex items-center gap-2.5">
                <Hash className="h-4 w-4 text-popover-foreground/70 shrink-0" />
                <div>
                  <p className="text-[11px] text-popover-foreground/70">
                    Course Code
                  </p>
                  <p className="font-mono text-xs font-semibold">
                    {course.code}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-popover-foreground/70 shrink-0" />
                <div>
                  <p className="text-[11px] text-popover-foreground/70">
                    Date Created
                  </p>
                  <p className="text-xs font-semibold">
                    {formatDate(course.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ResponsiveDialogFooter className="mt-6 border-t border-popover-foreground/10 pt-3 w-full mx-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              onEdit(course);
            }}
            className="text-foreground gap-1.5"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Course
          </Button>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
