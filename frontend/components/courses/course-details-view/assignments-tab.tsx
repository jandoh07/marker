"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatShortDate } from "@/lib/utils";
import { useAssignments } from "@/hooks/use-assignments";
import { Loader2, FileText, CheckCircle2 } from "lucide-react";

interface AssignmentsTabProps {
  courseId: string;
  isLecturer?: boolean;
}

export function AssignmentsTab({ courseId, isLecturer }: AssignmentsTabProps) {
  const router = useRouter();
  const { data: assignments = [], isLoading } = useAssignments(courseId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center border border-border/80 bg-card rounded-xl">
        <FileText className="h-10 w-10 text-card-foreground/50 mb-3" />
        <h3 className="text-lg font-semibold text-card-foreground/70">
          No Assignments Yet
        </h3>
        <p className="text-sm text-card-foreground/50 mt-1">
          {isLecturer
            ? "Create your first assignment to get started."
            : "No assignments have been posted for this course."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-card divide-y divide-border/30 overflow-hidden">
        {assignments.map((asg) => {
          return (
            <div
              key={asg.id}
              role="button"
              tabIndex={0}
              onClick={() =>
                router.push(`/courses/${courseId}/assignments/${asg.id}`)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  router.push(`/courses/${courseId}/assignments/${asg.id}`);
              }}
              className="px-4 py-3 flex items-center gap-3 hover:bg-card-foreground/3 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3 w-full">
                <FileText className="h-5 w-5 text-card-foreground/40 shrink-0 group-hover:text-primary transition-colors" />
                <span className="text-sm font-medium text-card-foreground truncate group-hover:text-primary transition-colors flex-1">
                  {asg.title}
                </span>
              </div>
              <div className="flex items-center gap-3 ml-auto shrink-0 text-xs text-card-foreground/70">
                {asg.submissions &&
                asg.submissions.length > 0 &&
                asg.submissions[0].grade !== null ? (
                  <>
                    <span className="flex items-center gap-1 text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">
                      <CheckCircle2 className="h-3 w-3" />
                      {asg.submissions[0].grade}/{asg.maxScore}
                    </span>
                    <span className="hidden sm:inline">
                      Due: {formatShortDate(asg.dueDate)}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline font-medium">
                      Max Score: {asg.maxScore}
                    </span>
                    <span>Due: {formatShortDate(asg.dueDate)}</span>
                  </>
                )}

                <ChevronRight className="h-4 w-4 text-card-foreground/25 group-hover:text-primary transition-colors" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
