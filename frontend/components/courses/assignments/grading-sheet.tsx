"use client";

import type { AssignmentSubmission } from "@marker/shared";
import { format } from "date-fns";
import { FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RichTextDisplay } from "@/components/ui/rich-text-editor";
import { useGradeSubmission } from "@/hooks/use-assignments";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface GradingSheetProps {
  courseId: string;
  assignmentId: string;
  submission: AssignmentSubmission | null;
  maxScore: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GradingSheet({
  courseId,
  assignmentId,
  submission,
  maxScore,
  open,
  onOpenChange,
}: GradingSheetProps) {
  const [grade, setGrade] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");

  const { mutateAsync: gradeSubmission, isPending } = useGradeSubmission(
    courseId,
    assignmentId,
  );

  // Sync state when submission changes
  if (
    submission &&
    open &&
    grade === "" &&
    feedback === "" &&
    submission.grade !== undefined
  ) {
    if (submission.grade !== null && grade === "") {
      setGrade(submission.grade.toString());
    }
    if (submission.feedback && feedback === "") {
      setFeedback(submission.feedback);
    }
  }

  const handleSave = async () => {
    if (!submission) return;
    try {
      await gradeSubmission({
        submissionId: submission.id,
        data: {
          grade: Number(grade),
          feedback: feedback || undefined,
        },
      });
      onOpenChange(false);
    } catch (err) {
      console.error("Failed to grade", err);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl  sm:min-w-lg md:min-w-xl overflow-y-auto custom-scrollbar px-4">
        <SheetHeader className="mb-6 px-0">
          <SheetTitle>Grade Submission</SheetTitle>
          <SheetDescription className="text-card-foreground/60">
            {submission?.student?.firstName} {submission?.student?.lastName} (
            {submission?.student?.schoolId || submission?.student?.email})
          </SheetDescription>
        </SheetHeader>

        {submission ? (
          <div className="flex flex-col gap-8 pb-10">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Submitted Work
              </h3>
              <div className="text-xs text-card-foreground/70 mb-2">
                Submitted on{" "}
                {format(new Date(submission.submittedAt), "MMM d, yyyy h:mm a")}
              </div>

              {submission.description ? (
                <div className="p-2 rounded-md border border-border/20 bg-muted/5">
                  <RichTextDisplay content={submission.description} />
                </div>
              ) : (
                <p className="text-sm italic text-card-foreground/5">
                  No text response provided.
                </p>
              )}

              {submission.attachments && submission.attachments.length > 0 && (
                <div className="space-y-2 mt-4">
                  <span className="text-sm font-medium">Attachments:</span>
                  <div className="grid grid-cols-1 gap-2">
                    {submission.attachments.map((file: any, i: number) => {
                      let fileUrl = file.url;
                      if (
                        (fileUrl.includes("localhost") ||
                          fileUrl.includes("minio")) &&
                        typeof window !== "undefined"
                      ) {
                        fileUrl = fileUrl.replace(
                          /https?:\/\/(localhost|minio):\d+/,
                          `http://${window.location.hostname}:9000`,
                        );
                      }

                      return (
                        <a
                          key={i}
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium bg-muted/5 p-2 rounded-lg flex gap-2 items-center"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          {file.name}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6 pt-6 border-t border-border">
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Evaluation
              </h3>
              <div className="flex justify-between items-center gap-2">
                <label className="text-sm font-medium shrink-0">
                  Grade (out of {maxScore})
                </label>
                <Input
                  type="number"
                  min="0"
                  max={maxScore}
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder={`e.g. ${maxScore}`}
                  className=""
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Feedback (Optional)
                </label>
                <Textarea
                  value={feedback}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setFeedback(e.target.value)
                  }
                  placeholder="Provide constructive feedback..."
                  className="min-h-25 mt-2"
                />
              </div>

              <Button
                onClick={handleSave}
                disabled={isPending || grade === ""}
                className="w-full sm:w-auto"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving Grade...
                  </>
                ) : (
                  "Save Grade"
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center text-muted-foreground">
            No submission selected
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
