"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { formatDate, mockQuizzes, quizStatusMeta } from "./mock-data";
import { QuizItem } from "./types";

interface QuizzesTabProps {
  courseId?: string;
  isLecturer?: boolean;
  quizzes?: QuizItem[];
}

export function QuizzesTab({
  courseId: _courseId,
  isLecturer = false,
  quizzes = mockQuizzes,
}: QuizzesTabProps) {
  return (
    <div className="space-y-4">
      {/* <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-card">Quizzes & Assessments</h2>
        {isLecturer && (
          <Button size="sm" className="h-8 text-xs gap-1.5 cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
            <span>Create Quiz</span>
          </Button>
        )}
      </div> */}

      <div className="space-y-3">
        {quizzes.map((quiz) => {
          const { label, color } = quizStatusMeta(quiz.attempt);
          const isGraded = quiz.attempt?.status === "GRADED";
          const isSubmitted = quiz.attempt?.status === "SUBMITTED";
          const isAvailable = !quiz.attempt;

          return (
            <div
              key={quiz.id}
              className="rounded-xl border border-border/80 bg-card p-5 hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${color}`}
                  >
                    {label}
                  </span>
                  <span className="text-xs text-card-foreground/60">
                    Due {formatDate(quiz.dueDate)}
                  </span>
                </div>
                <h4 className="text-base font-bold text-card-foreground">
                  {quiz.title}
                </h4>
                {quiz.description && (
                  <p className="text-xs text-card-foreground/60 leading-relaxed line-clamp-2">
                    {quiz.description}
                  </p>
                )}
                <div className="flex items-center gap-3 text-xs text-card-foreground/60 pt-0.5">
                  <span>{quiz.durationMins} min</span>
                  <span>•</span>
                  <span>{quiz.questions.length} Questions</span>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                {isGraded && quiz.attempt && (
                  <div className="text-right text-xs">
                    <span className="text-card-foreground/60 block">Score</span>
                    <span className="font-bold text-emerald-500">
                      {quiz.attempt.score}/{quiz.attempt.maxScore} (
                      {Math.round(
                        (quiz.attempt.score! / quiz.attempt.maxScore) * 100,
                      )}
                      %)
                    </span>
                  </div>
                )}
                {isSubmitted && (
                  <div className="text-right text-xs">
                    <span className="text-card-foreground/60 block">
                      Status
                    </span>
                    <span className="font-semibold text-blue-500">
                      Awaiting review
                    </span>
                  </div>
                )}
                {isAvailable && (
                  <Button size="sm" className="h-8 text-xs cursor-pointer">
                    Take Quiz
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
