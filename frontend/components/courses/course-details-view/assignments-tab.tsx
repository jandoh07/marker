"use client";

import { Button } from "@/components/ui/button";
import { ChevronRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  assignmentStatusMeta,
  formatShortDate,
  getAssignmentStatus,
  mockAssignments,
} from "./mock-data";
import type { AssignmentItem } from "./types";

interface AssignmentsTabProps {
  courseId: string;
  isLecturer?: boolean;
  assignments?: AssignmentItem[];
}

export function AssignmentsTab({
  courseId,
  isLecturer = false,
  assignments = mockAssignments,
}: AssignmentsTabProps) {
  const router = useRouter();

  return (
    <div className="space-y-4">
      {/* <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-card">Course Assignments</h2>
        {isLecturer && (
          <Button size="sm" className="h-8 text-xs gap-1.5 cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Assignment</span>
          </Button>
        )}
      </div> */}

      <div className="rounded-xl border border-border/80 bg-card divide-y divide-border/60 overflow-hidden">
        {assignments.map((asg) => {
          const status = getAssignmentStatus(asg);
          const { label, color } = assignmentStatusMeta(status);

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
              className="px-4 py-3 flex items-center gap-3 hover:bg-card-foreground/[0.03] transition-colors cursor-pointer group"
            >
              {/* Status badge */}
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded border shrink-0 ${color}`}
              >
                {label}
              </span>

              {/* Title */}
              <span className="text-sm font-medium text-card-foreground truncate group-hover:text-primary transition-colors">
                {asg.title}
              </span>

              {/* Meta info pushed to the right */}
              <div className="flex items-center gap-3 ml-auto shrink-0 text-xs text-card-foreground/50">
                {/* Grade if graded */}
                {asg.submission?.grade !== undefined &&
                  asg.submission?.grade !== null && (
                    <span className="text-emerald-500 font-semibold">
                      {asg.submission.grade}/{asg.maxScore}
                    </span>
                  )}

                {/* Max score */}
                <span>{asg.maxScore} pts</span>

                {/* Due date */}
                <span className="hidden sm:inline">
                  {formatShortDate(asg.dueDate)}
                </span>

                {/* Chevron */}
                <ChevronRight className="h-4 w-4 text-card-foreground/25 group-hover:text-primary transition-colors" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
