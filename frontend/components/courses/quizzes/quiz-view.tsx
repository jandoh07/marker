"use client";

import { useState } from "react";
import { useQuiz, useStartQuizAttempt } from "@/hooks/use-quizzes";
import { useAuth } from "@/context/auth-context";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { QuizDetails } from "./quiz-details";
import { QuizSubmissionsTable } from "./quiz-submissions-table";
import { StudentQuizActive } from "./student-quiz-active";

interface QuizViewProps {
  courseId: string;
  quizId: string;
}

export function QuizView({ courseId, quizId }: QuizViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [isTakingQuiz, setIsTakingQuiz] = useState(false);
  const isLecturer = user?.role === "LECTURER";

  const { data: quiz, isLoading, error } = useQuiz(courseId, quizId, {
    includeQuestions: isTakingQuiz || isLecturer,
  });

  const startAttemptMutation = useStartQuizAttempt(courseId, quizId);

  const handleStartQuiz = async () => {
    try {
      if (!quiz?.attempt || quiz.attempt.status !== "IN_PROGRESS") {
        await startAttemptMutation.mutateAsync();
      }
      setIsTakingQuiz(true);
    } catch (err) {
      console.error("Failed to start quiz attempt:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="flex flex-col items-center justify-center min-h-100 gap-4">
        <p className="text-destructive font-medium">Failed to load quiz.</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
        </Button>
      </div>
    );
  }

  if (isTakingQuiz && !isLecturer) {
    return (
      <StudentQuizActive
        quiz={quiz}
        courseId={courseId}
        onExit={() => setIsTakingQuiz(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 p-1.5 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0 -ml-2 text-muted-foreground hover:text-foreground cursor-pointer"
          onClick={() => router.push(`/courses/${courseId}?tab=quizzes`)}
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to Course
        </Button>
      </div>

      {isLecturer ? (
        <>
          <QuizDetails
            quiz={quiz}
            isLecturer={isLecturer}
            courseId={courseId}
          />

          <div className="mt-4 md:mt-8">
            <QuizSubmissionsTable
              quiz={quiz}
              courseId={courseId}
              quizId={quizId}
            />
          </div>
        </>
      ) : (
        <QuizDetails
          quiz={quiz}
          isLecturer={isLecturer}
          courseId={courseId}
          onStartQuiz={handleStartQuiz}
          isStartingQuiz={startAttemptMutation.isPending}
        />
      )}
    </div>
  );
}

export default QuizView;
