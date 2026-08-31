"use client";

import { useAssignment } from "@/hooks/use-assignments";
import { useAuth } from "@/context/auth-context";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { AssignmentDetails } from "./assignment-details";
import { StudentSubmissionPanel } from "./student-submission-panel";
import { LecturerSubmissionsTable } from "./lecturer-submissions-table";

interface AssignmentViewProps {
  courseId: string;
  assignmentId: string;
}

export function AssignmentView({
  courseId,
  assignmentId,
}: AssignmentViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const {
    data: assignment,
    isLoading,
    error,
  } = useAssignment(courseId, assignmentId);

  const isLecturer = user?.role === "LECTURER";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-100 gap-4">
        <p className="text-destructive font-medium">
          Failed to load assignment.
        </p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
        </Button>
      </div>
    );
  }

  const isPastDue = new Date() > new Date(assignment.dueDate);
  const hasSubmission =
    assignment.submissions && assignment.submissions.length > 0;

  return (
    <div className="flex flex-col gap-6 p-1.5 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0 -ml-2 text-muted-foreground hover:text-foreground"
          onClick={() => router.push(`/courses/${courseId}?tab=assignments`)}
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to Course
        </Button>
      </div>

      <AssignmentDetails assignment={assignment} isLecturer={isLecturer} courseId={courseId} />

      <div className="mt-4 md:mt-8">
        {isLecturer ? (
          <LecturerSubmissionsTable
            courseId={courseId}
            assignmentId={assignmentId}
            assignment={assignment}
          />
        ) : (
          (!isPastDue || hasSubmission) && (
            <StudentSubmissionPanel
              courseId={courseId}
              assignmentId={assignmentId}
              assignment={assignment}
            />
          )
        )}
      </div>
    </div>
  );
}
