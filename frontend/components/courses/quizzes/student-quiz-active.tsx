"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import type { QuizResponse } from "@marker/shared";
import {
  Timer,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  LayoutGrid,
  Loader2,
  Check,
} from "lucide-react";
import { useSaveQuizResponse, useSubmitQuizAttempt } from "@/hooks/use-quizzes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface StudentQuizActiveProps {
  quiz: QuizResponse;
  courseId: string;
  onExit: () => void;
}

interface QuestionAnswer {
  selectedOptionId?: string;
  writtenAnswer?: string;
}

export function StudentQuizActive({
  quiz,
  courseId,
  onExit,
}: StudentQuizActiveProps) {
  const questions = useMemo(() => {
    return quiz.questions || [];
  }, [quiz.questions]);

  const saveResponseMutation = useSaveQuizResponse(
    courseId,
    quiz.id,
    quiz.attempt?.id,
  );
  const submitAttemptMutation = useSubmitQuizAttempt(
    courseId,
    quiz.id,
    quiz.attempt?.id,
  );

  // Helper to determine where the user left off (first unanswered question)
  const getResumeIndex = () => {
    const list = quiz.questions || [];
    if (list.length === 0) return 0;
    const answeredIds = new Set(
      quiz.attempt?.responses
        ?.filter(
          (r) =>
            r.selectedOptionId ||
            (r.writtenAnswer && r.writtenAnswer.trim().length > 0),
        )
        .map((r) => r.questionId) || [],
    );
    const firstUnanswered = list.findIndex((q) => !answeredIds.has(q.id));
    return firstUnanswered !== -1 ? firstUnanswered : 0;
  };

  const [currentIndex, setCurrentIndex] = useState(getResumeIndex);
  const hasInitializedIndex = useRef(false);

  // Pre-fill answers from previous attempt responses if resuming
  const [answers, setAnswers] = useState<Record<string, QuestionAnswer>>(() => {
    const initial: Record<string, QuestionAnswer> = {};
    if (quiz.attempt?.responses) {
      for (const r of quiz.attempt.responses) {
        initial[r.questionId] = {
          selectedOptionId: r.selectedOptionId || undefined,
          writtenAnswer: r.writtenAnswer || undefined,
        };
      }
    }
    return initial;
  });

  // Sync answers and resumption index when questions or responses arrive/update
  useEffect(() => {
    if (quiz.attempt?.responses && quiz.attempt.responses.length > 0) {
      setAnswers((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const r of quiz.attempt!.responses!) {
          const currentAns = next[r.questionId];
          const newSelected = r.selectedOptionId || undefined;
          const newWritten = r.writtenAnswer || undefined;

          if (!currentAns) {
            next[r.questionId] = {
              selectedOptionId: newSelected,
              writtenAnswer: newWritten,
            };
            changed = true;
          } else {
            if (currentAns.selectedOptionId === undefined && newSelected) {
              next[r.questionId] = {
                ...next[r.questionId],
                selectedOptionId: newSelected,
              };
              changed = true;
            }
            if (currentAns.writtenAnswer === undefined && newWritten) {
              next[r.questionId] = {
                ...next[r.questionId],
                writtenAnswer: newWritten,
              };
              changed = true;
            }
          }
        }
        return changed ? next : prev;
      });

      if (!hasInitializedIndex.current && questions.length > 0) {
        hasInitializedIndex.current = true;
        const answeredIds = new Set(
          quiz.attempt.responses
            .filter(
              (r) =>
                r.selectedOptionId ||
                (r.writtenAnswer && r.writtenAnswer.trim().length > 0),
            )
            .map((r) => r.questionId),
        );
        const firstUnanswered = questions.findIndex(
          (q) => !answeredIds.has(q.id),
        );
        if (firstUnanswered > 0) {
          setCurrentIndex(firstUnanswered);
        }
      }
    }
  }, [quiz.attempt?.responses, questions]);

  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(
    quiz.attempt?.status === "SUBMITTED" || quiz.attempt?.status === "GRADED",
  );

  // Timer countdown in seconds - resume from startedAt if active
  const totalSeconds = (quiz.durationMins || 30) * 60;
  const calculateRemainingSeconds = () => {
    if (quiz.attempt?.startedAt) {
      const startMs = new Date(quiz.attempt.startedAt).getTime();
      if (!isNaN(startMs)) {
        const elapsedSec = Math.floor((Date.now() - startMs) / 1000);
        return Math.max(0, totalSeconds - elapsedSec);
      }
    }
    return totalSeconds;
  };

  const [secondsLeft, setSecondsLeft] = useState(calculateRemainingSeconds);

  const handleSubmitQuiz = async () => {
    setIsSubmitOpen(false);
    try {
      if (quiz.attempt?.id) {
        await submitAttemptMutation.mutateAsync();
      }
      setIsSubmitted(true);
    } catch (err) {
      console.error("Failed to submit quiz attempt:", err);
    }
  };

  useEffect(() => {
    if (isSubmitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSubmitted]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const isLowTime = secondsLeft < 300; // Under 5 minutes

  const currentQ = questions[currentIndex];

  const handleSelectOption = (qId: string, optId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { ...prev[qId], selectedOptionId: optId },
    }));
    if (quiz.attempt?.id) {
      saveResponseMutation.mutate({
        questionId: qId,
        data: { selectedOptionId: optId },
      });
    }
  };

  const handleTextAnswer = (qId: string, text: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { ...prev[qId], writtenAnswer: text },
    }));
  };

  const handleBlurText = (qId: string) => {
    const text = answers[qId]?.writtenAnswer;
    if (quiz.attempt?.id && text !== undefined) {
      saveResponseMutation.mutate({
        questionId: qId,
        data: { writtenAnswer: text },
      });
    }
  };

  // Debounced auto-save for written text
  useEffect(() => {
    if (!currentQ || currentQ.type === "MULTIPLE_CHOICE" || !quiz.attempt?.id)
      return;
    const text = answers[currentQ.id]?.writtenAnswer;
    if (text === undefined) return;

    const timeout = setTimeout(() => {
      saveResponseMutation.mutate({
        questionId: currentQ.id,
        data: { writtenAnswer: text },
      });
    }, 750);

    return () => clearTimeout(timeout);
  }, [answers[currentQ?.id]?.writtenAnswer, currentQ?.id]);

  const isAnswered = (qId: string) => {
    const ans = answers[qId];
    if (!ans) return false;
    return !!(
      ans.selectedOptionId ||
      (ans.writtenAnswer && ans.writtenAnswer.trim().length > 0)
    );
  };

  const answeredCount = questions.filter((q) => isAnswered(q.id)).length;
  const unansweredCount = questions.length - answeredCount;

  const currentAns = currentQ ? answers[currentQ.id] : undefined;

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-card-foreground/70">
          Loading quiz questions...
        </p>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border border-border/80 bg-card p-8 text-center space-y-5 shadow-xs">
          <div className="h-14 w-14 rounded-full bg-card-foreground/10 text-card-foreground flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-card-foreground">
              Quiz Submitted!
            </h2>
            <p className="text-xs text-card-foreground/70 leading-relaxed">
              Your responses for <strong>{quiz.title}</strong> have been
              recorded successfully.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border/60 bg-card-foreground/2 text-xs text-card-foreground/70 space-y-1">
            <div className="flex justify-between">
              <span>Questions Answered:</span>
              <span className="font-semibold text-card-foreground">
                {answeredCount} of {questions.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className="font-semibold text-card-foreground">
                Submitted for Review
              </span>
            </div>
          </div>

          <Button
            onClick={onExit}
            className="w-full bg-card-foreground/90 hover:bg-card-foreground text-card cursor-pointer text-xs"
          >
            Back to Course
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen min-w-screen fixed top-0 left-0 z-50 bg-background">
      <header className="sticky top-0 bg-card border-b border-border/80 px-4 md:px-8 py-3.5 shadow-xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="truncate">
            <h1 className="text-sm md:text-base font-bold text-card-foreground truncate">
              {quiz.title}
            </h1>
            <span className="text-xs text-card-foreground/60 hidden sm:inline">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs md:text-sm font-bold tracking-wider shrink-0 transition-colors ${
              isLowTime
                ? "border-destructive/40 text-destructive bg-destructive/10 animate-pulse"
                : "border-border/70 text-card-foreground bg-card-foreground/5"
            }`}
          >
            <Timer className="h-4 w-4 shrink-0" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              onClick={() => setIsSubmitOpen(true)}
              size="sm"
              className="gap-1.5 text-xs bg-card-foreground/90 hover:bg-card-foreground text-card cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full p-4 sm:p-6 md:p-8 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center justify-end w-full gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsOverviewOpen(true)}
              className="h-8 gap-2 text-xs border-border/80 bg-card hover:bg-muted text-card-foreground cursor-pointer"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-card-foreground" />
              <span>Questions Overview</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-muted text-muted-foreground font-mono font-medium">
                {answeredCount}/{questions.length}
              </span>
            </Button>
          </div>
        </div>

        {currentQ && (
          <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-7 shadow-xs space-y-6">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-border/50">
              <span className="text-xs font-bold text-card-foreground uppercase tracking-wider">
                Question {currentIndex + 1}
              </span>

              <span className="text-xs font-semibold text-card-foreground/70">
                {currentQ.points} {currentQ.points === 1 ? "point" : "points"}
              </span>
            </div>

            <p className="text-base sm:text-lg font-medium text-card-foreground leading-relaxed">
              {currentQ.questionText}
            </p>
            <div className="pt-2">
              {currentQ.type === "MULTIPLE_CHOICE" && (
                <div className="space-y-2.5">
                  {currentQ.options?.map((opt, optIdx) => {
                    const isSelected = currentAns?.selectedOptionId === opt.id;
                    const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

                    return (
                      <div
                        key={opt.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectOption(currentQ.id, opt.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            handleSelectOption(currentQ.id, opt.id);
                          }
                        }}
                        className={`flex items-center justify-between p-3.5 sm:p-4 rounded-xl border text-sm transition-all cursor-pointer select-none ${
                          isSelected
                            ? "border-card-foreground bg-card-foreground/10 text-card-foreground font-semibold shadow-xs"
                            : "border-border/70 bg-card hover:bg-card-foreground/3 text-card-foreground/90"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`h-6 w-6 rounded-md flex items-center justify-center text-xs font-bold transition-colors ${
                              isSelected
                                ? "bg-card-foreground text-card"
                                : "bg-card-foreground/5 text-card-foreground/70"
                            }`}
                          >
                            {letter}
                          </span>
                          <span>{opt.optionText}</span>
                        </div>

                        <div
                          className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? "border-card-foreground bg-card-foreground text-card"
                              : "border-border/80"
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3 stroke-3" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {currentQ.type === "FILL_IN" && (
                <div className="space-y-2">
                  <label className="text-xs text-card-foreground/60 font-medium">
                    Your Answer
                  </label>
                  <Input
                    placeholder="Type your short answer here..."
                    value={currentAns?.writtenAnswer || ""}
                    onChange={(e) =>
                      handleTextAnswer(currentQ.id, e.target.value)
                    }
                    onBlur={() => handleBlurText(currentQ.id)}
                    className="h-11 bg-card text-card-foreground text-sm"
                  />
                </div>
              )}

              {currentQ.type === "THEORY" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-card-foreground/60 font-medium">
                      Your Written Response
                    </label>
                    <span className="text-[11px] text-card-foreground/50">
                      {
                        (currentAns?.writtenAnswer || "")
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean).length
                      }{" "}
                      words
                    </span>
                  </div>
                  <Textarea
                    placeholder="Type your detailed explanation or answer here..."
                    value={currentAns?.writtenAnswer || ""}
                    onChange={(e) =>
                      handleTextAnswer(currentQ.id, e.target.value)
                    }
                    onBlur={() => handleBlurText(currentQ.id)}
                    className="min-h-48 bg-card text-card-foreground text-sm leading-relaxed"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="gap-1 text-xs cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </Button>

              {currentIndex < questions.length - 1 ? (
                <Button
                  size="sm"
                  onClick={() =>
                    setCurrentIndex((i) =>
                      Math.min(questions.length - 1, i + 1),
                    )
                  }
                  className="gap-1 text-xs bg-card-foreground/90 hover:bg-card-foreground text-card cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setIsSubmitOpen(true)}
                  className="gap-1.5 text-xs bg-card-foreground/90 hover:bg-card-foreground text-card cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Review & Submit</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </main>

      <Sheet open={isOverviewOpen} onOpenChange={setIsOverviewOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md p-6 flex flex-col gap-5 overflow-hidden"
        >
          <SheetHeader className="p-0 gap-1 text-left">
            <SheetTitle className="text-base font-bold text-card-foreground">
              Questions Overview
            </SheetTitle>
            <SheetDescription className="text-xs text-card-foreground/70 sr-only">
              Jump directly to any question in this quiz.
            </SheetDescription>
          </SheetHeader>
          <div className="flex items-center gap-4 text-[11px] text-card-foreground/70 pb-2 border-b border-border/50">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-card-foreground/70 bg-card text-card-foreground font-bold hover:bg-card/40" />
              <span>Current</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-card-foreground text-card font-semibold hover:bg-card-foreground/70" />
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-card-foreground/20 bg-card hover:bg-card/50 text-card-foreground" />
              <span>Unanswered</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
            <div className="grid grid-cols-5 gap-2.5">
              {questions.map((q, idx) => {
                const active = idx === currentIndex;
                const answered = isAnswered(q.id);

                let btnClass =
                  "border border-card-foreground/20 bg-card hover:bg-card/50 text-card-foreground";
                if (active) {
                  btnClass =
                    "border border-card-foreground/70 bg-card text-card-foreground font-bold hover:bg-card/40";
                } else if (answered) {
                  btnClass =
                    "bg-card-foreground text-card font-semibold hover:bg-card-foreground/70";
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsOverviewOpen(false);
                    }}
                    className={`h-10 rounded-xl flex flex-col items-center justify-center text-xs transition-all cursor-pointer relative ${btnClass}`}
                  >
                    <span>{idx + 1}</span>
                    {answered && !active && (
                      <Check className="h-2.5 w-2.5 absolute top-1 right-1 stroke-3" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg">Submit Assessment?</DialogTitle>
            <DialogDescription className="text-xs text-card-foreground/70 pt-2 leading-relaxed">
              Are you sure you want to finish and submit your quiz attempt?
            </DialogDescription>
          </DialogHeader>

          <div className="py-3 text-xs space-y-2 border-y border-border/50 my-2">
            <div className="flex justify-between items-center text-card-foreground">
              <span>Answered:</span>
              <span className="font-bold">
                {answeredCount} of {questions.length} questions
              </span>
            </div>

            {unansweredCount > 0 && (
              <div className="flex items-center gap-2 text-amber-500 font-medium pt-1">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  You have {unansweredCount} unanswered{" "}
                  {unansweredCount === 1 ? "question" : "questions"}!
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="">
            <Button
              variant="outline"
              onClick={() => setIsSubmitOpen(false)}
              className="text-xs cursor-pointer text-card"
            >
              Continue Working
            </Button>
            <Button
              onClick={handleSubmitQuiz}
              disabled={submitAttemptMutation.isPending}
              className="bg-card-foreground/90 hover:bg-card-foreground text-card text-xs gap-1.5 cursor-pointer"
            >
              {submitAttemptMutation.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Yes, Submit Quiz</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
