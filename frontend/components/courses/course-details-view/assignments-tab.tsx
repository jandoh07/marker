"use client";

import { useState } from "react";
import { ChevronRight, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatShortDate } from "@/lib/utils";
import { useAssignments, useGlobalAssignments } from "@/hooks/use-assignments";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Assignment, GlobalAssignmentItem } from "@marker/shared";

interface AssignmentsTabProps {
  courseId?: string;
  isLecturer?: boolean;
}

export function AssignmentsTab({ courseId, isLecturer }: AssignmentsTabProps) {
  const router = useRouter();
  const isGlobalMode = !courseId || courseId === "ALL";
  const [page, setPage] = useState(1);
  const { data: courseAssignments = [], isLoading: isCourseLoading } =
    useAssignments(!isGlobalMode && courseId ? courseId : "");
  const { data: globalData, isLoading: isGlobalLoading } = useGlobalAssignments(
    isGlobalMode ? { page, limit: 10 } : undefined,
  );

  const isLoading = isGlobalMode ? isGlobalLoading : isCourseLoading;
  const assignments: (Assignment | GlobalAssignmentItem)[] = isGlobalMode
    ? globalData?.data || []
    : courseAssignments;
  const totalPages = isGlobalMode ? globalData?.pagination?.totalPages || 1 : 1;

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
            : isGlobalMode
              ? "No assignments found across your courses."
              : "No assignments have been posted for this course."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-card divide-y divide-border/30 overflow-hidden">
        {assignments.map((asg) => {
          const targetOfferingId = asg.courseOfferingId || courseId;
          const globalItem = asg as GlobalAssignmentItem;
          const courseCode = globalItem.courseOffering?.course?.code;

          return (
            <div
              key={asg.id}
              role="button"
              tabIndex={0}
              onClick={() =>
                router.push(
                  `/courses/${targetOfferingId}/assignments/${asg.id}`,
                )
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  router.push(
                    `/courses/${targetOfferingId}/assignments/${asg.id}`,
                  );
              }}
              className="px-4 py-3 flex items-center gap-3 hover:bg-card-foreground/3 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <FileText className="h-5 w-5 text-card-foreground/40 shrink-0 transition-colors" />
                <span className="text-sm font-medium text-card-foreground truncate group-hover:text-card-foreground/80 transition-colors">
                  {asg.title}
                </span>
                {courseCode && (
                  <Badge
                    variant="secondary"
                    className="text-[11px] font-semibold px-2 py-0.5 shrink-0"
                  >
                    {courseCode}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3 ml-auto shrink-0 text-xs text-card-foreground/70">
                {!isLecturer &&
                asg.submissions &&
                asg.submissions.length > 0 &&
                asg.submissions[0].grade !== null ? (
                  <span className="flex items-center gap-1 text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">
                    <CheckCircle2 className="h-3 w-3" />
                    {asg.submissions[0].grade}/{asg.maxScore}
                  </span>
                ) : !isLecturer &&
                  asg.submissions &&
                  asg.submissions.length > 0 &&
                  asg.submissions[0].submittedAt ? (
                  <span className="flex items-center gap-1 text-amber-500 font-medium bg-amber-500/10 px-2 py-0.5 rounded">
                    Submitted on{" "}
                    {formatShortDate(asg.submissions[0].submittedAt)}
                  </span>
                ) : (
                  <>
                    <span className="hidden sm:inline font-medium">
                      Max Score: {asg.maxScore}
                    </span>
                    <span>Due: {formatShortDate(asg.dueDate)}</span>
                  </>
                )}

                <ChevronRight className="h-4 w-4 text-card-foreground/25 group-hover:text-card-foreground/70 transition-colors" />
              </div>
            </div>
          );
        })}
      </div>

      {isGlobalMode && totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer text-xs h-8 bg-card text-card-foreground hover:bg-card/70 hover:text-card-foreground"
          >
            Previous
          </Button>
          <span className="text-xs text-card-foreground/70">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="cursor-pointer text-xs h-8 bg-card text-card-foreground hover:bg-card/70 hover:text-card-foreground"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
