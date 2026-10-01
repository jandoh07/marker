"use client";

import { useRouter } from "next/navigation";
import { ChevronRight, FileQuestion, Loader2, Plus } from "lucide-react";
import { formatShortDate } from "@/lib/utils";
import { useQuizzes } from "@/hooks/use-quizzes";
import { Button } from "@/components/ui/button";
import type { QuizResponse } from "@marker/shared";

interface QuizzesTabProps {
  courseId: string;
  isLecturer?: boolean;
  onCreateQuiz?: () => void;
}

export function QuizzesTab({
  courseId,
  isLecturer = false,
  onCreateQuiz,
}: QuizzesTabProps) {
  const router = useRouter();
  const { data: quizzes = [], isLoading } = useQuizzes(courseId);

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
            : "No quizzes have been posted for this course."}
        </p>
        {isLecturer && onCreateQuiz && (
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
        {quizzes.map((quiz: QuizResponse) => {
          return (
            <div
              key={quiz.id}
              role="button"
              tabIndex={0}
              onClick={() =>
                router.push(`/courses/${courseId}/quizzes/${quiz.id}`)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  router.push(`/courses/${courseId}/quizzes/${quiz.id}`);
              }}
              className="px-4 py-3 flex items-center gap-3 hover:bg-card-foreground/3 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3 w-full">
                <FileQuestion className="h-5 w-5 text-card-foreground/40 shrink-0" />
                <span className="text-sm font-medium text-card-foreground truncate group-hover:text-card-foreground/80 transition-colors flex-1">
                  {quiz.title}
                </span>
              </div>
              <div className="flex items-center gap-3 ml-auto shrink-0 text-xs text-card-foreground/70">
                <span className="hidden sm:inline font-medium">
                  {quiz.durationMins} mins
                </span>
                {(quiz._count?.questions ?? quiz.questions?.length ?? 0) >
                  0 && (
                  <span className="hidden md:inline text-card-foreground/50">
                    • {quiz._count?.questions ?? quiz.questions?.length} Qs
                  </span>
                )}
                <span>Due: {formatShortDate(quiz.dueDate)}</span>
                <ChevronRight className="h-4 w-4 text-card-foreground/25 group-hover:text-card-foreground/70 transition-colors" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
