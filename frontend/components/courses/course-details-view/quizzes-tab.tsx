"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, FileQuestion, CheckCircle2, Loader2, Plus } from "lucide-react";
import { formatShortDate } from "@/lib/utils";
import { useQuizzes, useGlobalQuizzes } from "@/hooks/use-quizzes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { QuizResponse, GlobalQuizItem } from "@marker/shared";

interface QuizzesTabProps {
  courseId?: string;
  isLecturer?: boolean;
  onCreateQuiz?: () => void;
}

export function QuizzesTab({
  courseId,
  isLecturer = false,
  onCreateQuiz,
}: QuizzesTabProps) {
  const router = useRouter();
  const isGlobalMode = !courseId || courseId === "ALL";
  const [page, setPage] = useState(1);
  const { data: courseQuizzes = [], isLoading: isCourseLoading } = useQuizzes(
    !isGlobalMode && courseId ? courseId : "",
  );
  const { data: globalData, isLoading: isGlobalLoading } = useGlobalQuizzes(
    isGlobalMode ? { page, limit: 10 } : undefined,
  );

  const isLoading = isGlobalMode ? isGlobalLoading : isCourseLoading;
  const quizzes: (QuizResponse | GlobalQuizItem)[] = isGlobalMode
    ? globalData?.data || []
    : courseQuizzes;
  const totalPages = isGlobalMode ? globalData?.pagination?.totalPages || 1 : 1;

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (quizzes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center border border-border/80 bg-card rounded-xl">
        <FileQuestion className="h-10 w-10 text-card-foreground/50 mb-3" />
        <h3 className="text-lg font-semibold text-card-foreground/70">
          No Quizzes Yet
        </h3>
        <p className="text-sm text-card-foreground/50 mt-1">
          {isLecturer
            ? "Create your first quiz to get started."
            : isGlobalMode
              ? "No quizzes found across your courses."
              : "No quizzes have been posted for this course."}
        </p>
        {isLecturer && onCreateQuiz && !isGlobalMode && (
          <Button
            size="sm"
            onClick={onCreateQuiz}
            className="mt-4 gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Quiz</span>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-card divide-y divide-border/30 overflow-hidden">
        {quizzes.map((quiz) => {
          const targetOfferingId = quiz.courseOfferingId || courseId;
          const globalItem = quiz as GlobalQuizItem;
          const courseCode = globalItem.courseOffering?.course?.code;
          const attempt = !isLecturer ? quiz.attempt : null;
          const isGraded =
            attempt &&
            (attempt.status === "GRADED" || attempt.score !== null);
          const isSubmitted =
            attempt &&
            !isGraded &&
            (attempt.status === "SUBMITTED" || attempt.submittedAt);
          const totalPoints =
            (quiz as any).totalPoints ?? attempt?.maxScore ?? 0;

          return (
            <div
              key={quiz.id}
              role="button"
              tabIndex={0}
              onClick={() =>
                router.push(`/courses/${targetOfferingId}/quizzes/${quiz.id}`)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  router.push(
                    `/courses/${targetOfferingId}/quizzes/${quiz.id}`,
                  );
              }}
              className="px-4 py-3 flex items-center gap-3 hover:bg-card-foreground/3 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <FileQuestion className="h-5 w-5 text-card-foreground/40 shrink-0" />
                <span className="text-sm font-medium text-card-foreground truncate group-hover:text-card-foreground/80 transition-colors">
                  {quiz.title}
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
                {isGraded ? (
                  <span className="flex items-center gap-1 text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">
                    <CheckCircle2 className="h-3 w-3" />
                    {attempt.score}/{totalPoints}
                  </span>
                ) : isSubmitted ? (
                  <span className="flex items-center gap-1 text-amber-500 font-medium bg-amber-500/10 px-2 py-0.5 rounded">
                    {attempt.submittedAt
                      ? `Submitted on ${formatShortDate(attempt.submittedAt)}`
                      : "Submitted"}
                  </span>
                ) : (
                  <>
                    <span className="hidden sm:inline font-medium">
                      {quiz.durationMins} mins
                    </span>
                    {(quiz._count?.questions ??
                      quiz.questions?.length ??
                      0) > 0 && (
                      <span className="hidden md:inline text-card-foreground/50">
                        • {quiz._count?.questions ?? quiz.questions?.length} Qs
                      </span>
                    )}
                    <span>Due: {formatShortDate(quiz.dueDate)}</span>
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
