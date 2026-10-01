"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { QuizResponse } from "@marker/shared";
import { format } from "date-fns";
import {
  Clock,
  Timer,
  HelpCircle,
  Award,
  Calendar,
  EllipsisVertical,
  Pencil,
  Trash2,
  Play,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { useDeleteQuiz } from "@/hooks/use-quizzes";
import { EditQuizDialog } from "./edit-quiz-dialog";

interface QuizDetailsProps {
  quiz: QuizResponse;
  isLecturer: boolean;
  courseId: string;
  onStartQuiz?: () => void;
  isStartingQuiz?: boolean;
}

function formatDateSafe(
  val: string | Date | null | undefined,
  fmt: string = "MMM d, yyyy h:mm a",
  fallback = "--",
): string {
  if (!val) return fallback;
  const d = new Date(val);
  if (isNaN(d.getTime())) return fallback;
  return format(d, fmt);
}

export function QuizDetails({
  quiz,
  isLecturer,
  courseId,
  onStartQuiz,
  isStartingQuiz,
}: QuizDetailsProps) {
  const router = useRouter();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const deleteQuizMutation = useDeleteQuiz(courseId);

  const handleDelete = async () => {
    try {
      await deleteQuizMutation.mutateAsync(quiz.id);
      setIsDeleteDialogOpen(false);
      router.push(`/courses/${courseId}?tab=quizzes`);
    } catch (err) {
      console.error("Failed to delete quiz:", err);
    }
  };

  const dueDateObj = quiz?.dueDate ? new Date(quiz.dueDate) : null;
  const isDueDateValid = dueDateObj !== null && !isNaN(dueDateObj.getTime());
  const isPastDue = isDueDateValid ? new Date() > dueDateObj : false;

  const startTimeObj = quiz?.startTime ? new Date(quiz.startTime) : null;
  const isStartTimeValid =
    startTimeObj !== null && !isNaN(startTimeObj.getTime());
  const isUpcoming = isStartTimeValid ? new Date() < startTimeObj : false;

  const isAvailable = !isPastDue && !isUpcoming;
  const isAttemptInProgress = quiz?.attempt?.status === "IN_PROGRESS";
  const isAttemptSubmitted =
    quiz?.attempt?.status === "SUBMITTED" || quiz?.attempt?.status === "GRADED";

  const questionsCount =
    quiz?._count?.questions ?? quiz?.questions?.length ?? 0;
  const totalPoints =
    quiz?.totalPoints ??
    quiz?.questions?.reduce((acc, q) => acc + (q.points || 0), 0) ??
    0;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
      <div className="p-4 flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-card-foreground">
              {quiz?.title || "Untitled Quiz"}
            </h1>
            {isLecturer && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-card-foreground/70 font-medium">
                <span
                  className={`flex items-center gap-1.5 ${
                    isPastDue ? "text-destructive" : ""
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  Due {formatDateSafe(quiz?.dueDate)}
                  {isPastDue && (
                    <span className="ml-2 px-2 py-0.5 rounded bg-destructive/10 text-destructive text-[10px] font-bold uppercase tracking-wider">
                      Closed
                    </span>
                  )}
                </span>

                {quiz?.startTime && (
                  <span className="flex items-center gap-1.5">
                    <div className="h-4 w-px bg-border mx-1" />
                    <Calendar className="h-4 w-4" />
                    Available: {formatDateSafe(quiz.startTime)}
                  </span>
                )}

                <span className="flex items-center gap-1.5">
                  <div className="h-4 w-px bg-border mx-1" />
                  <Timer className="h-4 w-4" />
                  {quiz.durationMins} Mins
                </span>

                {questionsCount > 0 && (
                  <span className="flex items-center gap-1.5">
                    <div className="h-4 w-px bg-border mx-1" />
                    <HelpCircle className="h-4 w-4" />
                    {questionsCount}{" "}
                    {questionsCount === 1 ? "Question" : "Questions"}
                  </span>
                )}

                <span className="flex items-center gap-1.5">
                  <div className="h-4 w-px bg-border mx-1" />
                  <Award className="h-4 w-4" />
                  Max Score: {totalPoints}
                </span>
              </div>
            )}
          </div>

          {isLecturer && (
            <DropdownMenu>
              <DropdownMenuTrigger className="shrink-0 rounded-md -mr-1.5 p-0.5 hover:bg-card-foreground/20 cursor-pointer">
                <EllipsisVertical className="h-5 w-5 text-card-foreground/70 hover:text-card-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => setIsEditDialogOpen(true)}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit Quiz
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Quiz
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="h-px w-full bg-border/40" />

        <div className="text-card-foreground">
          {quiz.description ? (
            <div className="prose prose-sm sm:prose-base max-w-none text-card-foreground leading-relaxed">
              {quiz.description}
            </div>
          ) : (
            <p className="text-muted-foreground italic text-sm">
              No description provided.
            </p>
          )}
        </div>

        {!isLecturer && (
          <>
            <div className="h-px w-full bg-border/40" />
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
              <div className="text-xs text-card-foreground/70">
                {isPastDue && (
                  <span className="text-destructive font-medium flex items-center gap-1.5">
                    <Clock className="h-4 w-4 shrink-0" />
                    This quiz closed on {formatDateSafe(quiz.dueDate)}.
                  </span>
                )}
                {isUpcoming && (
                  <span className="font-medium flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 shrink-0 text-card-foreground/50" />
                    Opens on {formatDateSafe(quiz.startTime)}.
                  </span>
                )}
                {isAvailable && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-card-foreground/50 shrink-0" />
                    Due by {formatDateSafe(quiz.dueDate)}.
                  </span>
                )}
              </div>

              <div>
                {isAttemptSubmitted ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                      {quiz.attempt?.status === "GRADED"
                        ? `Score: ${quiz.attempt.score ?? 0} / ${quiz.attempt.maxScore} pts`
                        : "Submitted for Grading"}
                    </span>
                  </div>
                ) : isAttemptInProgress ? (
                  <Button
                    onClick={onStartQuiz}
                    disabled={isStartingQuiz}
                    className="px-6 gap-2 bg-card-foreground/90 hover:bg-card-foreground text-card cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>
                      {isStartingQuiz ? "Resuming..." : "Resume Quiz"}
                    </span>
                  </Button>
                ) : isPastDue ? (
                  <Button disabled variant="outline" className="px-6 text-xs">
                    Quiz Closed
                  </Button>
                ) : isUpcoming ? (
                  <Button disabled variant="outline" className="px-6 text-xs">
                    Not Yet Open
                  </Button>
                ) : (
                  <Button
                    onClick={() => setIsConfirmOpen(true)}
                    disabled={isStartingQuiz}
                    className="px-6 gap-2 bg-card-foreground/90 hover:bg-card-foreground text-card cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Start Quiz</span>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg">Start Quiz Attempt?</DialogTitle>
            <DialogDescription className="text-xs text-card-foreground/70 pt-2 leading-relaxed">
              You are about to begin <strong>{quiz.title}</strong>. You will
              have <strong>{quiz.durationMins} minutes</strong> to complete all
              questions. Once started, the timer runs continuously.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-3">
            <Button
              variant="outline"
              onClick={() => setIsConfirmOpen(false)}
              className="text-xs cursor-pointer text-card"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setIsConfirmOpen(false);
                onStartQuiz?.();
              }}
              disabled={isStartingQuiz}
              className="bg-card-foreground/90 hover:bg-card-foreground text-card text-xs gap-1.5 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isStartingQuiz ? "Starting..." : "Begin Assessment"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isLecturer && (
        <>
          <EditQuizDialog
            courseId={courseId}
            quiz={quiz}
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
          />
          <DeleteDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            title="Delete Quiz"
            description="Are you sure you want to delete this quiz? This action cannot be undone and will delete all student attempts and responses."
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  );
}
