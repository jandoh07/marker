"use client";

import { useState, useEffect, useMemo } from "react";
import { format } from "date-fns";
import {
  CheckCircle2,
  XCircle,
  BookOpen,
  AlignLeft,
  ListChecks,
  Clock,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useGradeQuizResponse } from "@/hooks/use-quizzes";

function formatDateSafe(
  val: string | Date | null | undefined,
  fmt: string = "MMM d, h:mm a",
  fallback = "Not submitted",
): string {
  if (!val) return fallback;
  const d = new Date(val);
  if (isNaN(d.getTime())) return fallback;
  return format(d, fmt);
}

export interface QuizSubmissionResponse {
  questionId: string;
  questionText: string;
  type: "MULTIPLE_CHOICE" | "FILL_IN" | "THEORY";
  points: number;
  pointsAwarded: number | null;
  selectedOptionId?: string | null;
  selectedOptionText?: string | null;
  correctOptionText?: string;
  isCorrect?: boolean;
  writtenAnswer?: string | null;
  expectedAnswer?: string | null;
  feedback?: string | null;
  options?: {
    id: string;
    optionText: string;
    isCorrect: boolean;
  }[];
}

export interface QuizSubmissionItem {
  id: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    schoolId: string;
  };
  status: "GRADED" | "SUBMITTED" | "IN_PROGRESS";
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  maxScore: number;
  responses: QuizSubmissionResponse[];
}

interface QuizGradingSheetProps {
  submission: QuizSubmissionItem | null;
  maxScore: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId?: string;
  quizId?: string;
}

type QuestionFilter = "ALL" | "THEORY" | "FILL_IN" | "MULTIPLE_CHOICE";

export function QuizGradingSheet({
  submission,
  maxScore,
  open,
  onOpenChange,
  courseId,
  quizId,
}: QuizGradingSheetProps) {
  const [generalFeedback, setGeneralFeedback] = useState<string>("");
  const [questionScores, setQuestionScores] = useState<Record<string, number>>(
    {},
  );
  const [questionFeedbacks, setQuestionFeedbacks] = useState<
    Record<string, string>
  >({});
  const [activeFilter, setActiveFilter] = useState<QuestionFilter>("ALL");
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);

  const gradeMutation = useGradeQuizResponse(courseId || "", quizId || "");

  useEffect(() => {
    if (submission && open) {
      const initialScores: Record<string, number> = {};
      const initialFeedbacks: Record<string, string> = {};

      submission.responses.forEach((resp) => {
        if (resp.pointsAwarded !== null && resp.pointsAwarded !== undefined) {
          initialScores[resp.questionId] = resp.pointsAwarded;
        } else if (resp.type === "MULTIPLE_CHOICE") {
          initialScores[resp.questionId] = resp.isCorrect ? resp.points : 0;
        }
        if (resp.feedback) {
          initialFeedbacks[resp.questionId] = resp.feedback;
        }
      });

      setQuestionScores(initialScores);
      setQuestionFeedbacks(initialFeedbacks);
      setGeneralFeedback("");
      setActiveFilter("ALL");
      setCurrentIndex(0);
    }
  }, [submission, open]);

  // Total score calculated dynamically from question scores
  const calculatedTotal = useMemo(() => {
    if (!submission) return 0;
    return submission.responses.reduce((sum, r) => {
      return sum + (questionScores[r.questionId] ?? 0);
    }, 0);
  }, [submission, questionScores]);

  // Counts by question type
  const counts = useMemo(() => {
    if (!submission) {
      return { ALL: 0, THEORY: 0, FILL_IN: 0, MULTIPLE_CHOICE: 0 };
    }
    return {
      ALL: submission.responses.length,
      THEORY: submission.responses.filter((r) => r.type === "THEORY").length,
      FILL_IN: submission.responses.filter((r) => r.type === "FILL_IN").length,
      MULTIPLE_CHOICE: submission.responses.filter(
        (r) => r.type === "MULTIPLE_CHOICE",
      ).length,
    };
  }, [submission]);

  // Filtered responses based on type selection
  const filteredResponses = useMemo(() => {
    if (!submission) return [];
    if (activeFilter === "ALL") return submission.responses;
    return submission.responses.filter((r) => r.type === activeFilter);
  }, [submission, activeFilter]);

  // Ensure current index is within bounds of filtered list
  const activeQuestionIndex = Math.min(
    currentIndex,
    Math.max(0, filteredResponses.length - 1),
  );
  const currentResp = filteredResponses[activeQuestionIndex];

  const handleScoreChange = (
    qId: string,
    value: string | number,
    maxPoints: number,
  ) => {
    const num = Math.min(Math.max(0, Number(value) || 0), maxPoints);
    setQuestionScores((prev) => ({ ...prev, [qId]: num }));
  };

  const handleMarkCorrect = (qId: string, maxPoints: number) => {
    handleScoreChange(qId, maxPoints, maxPoints);
  };

  const handleMarkIncorrect = (qId: string, maxPoints: number) => {
    handleScoreChange(qId, 0, maxPoints);
  };

  const handleFeedbackChange = (qId: string, val: string) => {
    setQuestionFeedbacks((prev) => ({ ...prev, [qId]: val }));
  };

  const handleFilterChange = (filter: QuestionFilter) => {
    setActiveFilter(filter);
    setCurrentIndex(0);
  };

  const handleSave = async () => {
    if (!submission || !courseId || !quizId) {
      onOpenChange(false);
      return;
    }
    setIsSaving(true);
    try {
      const promises = submission.responses.map((resp) => {
        const qId = resp.questionId;
        const points = questionScores[qId] ?? 0;
        const feedback = questionFeedbacks[qId] || generalFeedback || null;
        return gradeMutation.mutateAsync({
          attemptId: submission.id,
          questionId: qId,
          data: { pointsAwarded: points, feedback },
        });
      });
      await Promise.all(promises);
      onOpenChange(false);
    } catch (err) {
      console.error("Failed to grade submission:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Find original 1-based index in the full quiz
  const originalQuestionNumber =
    currentResp && submission
      ? submission.responses.findIndex(
          (r) => r.questionId === currentResp.questionId,
        ) + 1
      : 1;

  const currentScore = currentResp
    ? (questionScores[currentResp.questionId] ?? 0)
    : 0;
  const isQuestionCorrect = currentResp && currentScore > 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl md:min-w-2xl overflow-y-auto px-4 sm:px-6 custom-scrollbar">
        <SheetHeader className="mb-4 px-0">
          <SheetTitle className="text-xl">Quiz Submission Review</SheetTitle>
          <SheetDescription className="text-card-foreground/70">
            {submission?.student?.firstName} {submission?.student?.lastName} •{" "}
            {submission?.student?.schoolId} ({submission?.student?.email})
          </SheetDescription>
        </SheetHeader>

        {submission ? (
          <div className="flex flex-col gap-5 pb-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-xl border border-border/40 bg-card/60">
              <div className="space-y-0.5">
                <span className="text-[11px] text-card-foreground/60 font-medium uppercase tracking-wider block">
                  Status
                </span>
                {submission.status === "GRADED" && (
                  <Badge
                    variant="outline"
                    className="border-emerald-500/40 text-emerald-500 bg-emerald-500/10 text-xs font-semibold"
                  >
                    Graded
                  </Badge>
                )}
                {submission.status === "SUBMITTED" && (
                  <Badge
                    variant="outline"
                    className="border-amber-500/40 text-amber-500 bg-amber-500/10 text-xs font-semibold"
                  >
                    Needs Review
                  </Badge>
                )}
                {submission.status === "IN_PROGRESS" && (
                  <Badge
                    variant="outline"
                    className="border-blue-500/40 text-blue-500 bg-blue-500/10 text-xs font-semibold"
                  >
                    In Progress
                  </Badge>
                )}
              </div>

              <div className="space-y-0.5">
                <span className="text-[11px] text-card-foreground/60 font-medium uppercase tracking-wider block">
                  Total Score
                </span>
                <span className="text-sm font-bold text-card-foreground">
                  {calculatedTotal} / {maxScore} pts
                </span>
              </div>

              <div className="space-y-0.5 col-span-2 sm:col-span-1">
                <span className="text-[11px] text-card-foreground/60 font-medium uppercase tracking-wider block">
                  Submitted
                </span>
                <span className="text-xs text-card-foreground/80 flex items-center gap-1 font-medium">
                  <Clock className="h-3 w-3 text-card-foreground/50 shrink-0" />
                  {formatDateSafe(submission.submittedAt)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-card-foreground/70 uppercase tracking-wider flex items-center gap-1">
                  <Filter className="h-3.5 w-3.5" />
                  Filter by Question Type
                </span>
                <span className="text-xs text-card-foreground/70">
                  Showing {filteredResponses.length} of{" "}
                  {submission.responses.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant={activeFilter === "ALL" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleFilterChange("ALL")}
                  className="h-7 text-xs px-2.5 rounded-full cursor-pointer"
                >
                  All ({counts.ALL})
                </Button>
                {counts.THEORY > 0 && (
                  <Button
                    type="button"
                    variant={activeFilter === "THEORY" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("THEORY")}
                    className="h-7 text-xs px-2.5 rounded-full cursor-pointer"
                  >
                    <BookOpen className="h-3 w-3 mr-1" />
                    Theory ({counts.THEORY})
                  </Button>
                )}
                {counts.FILL_IN > 0 && (
                  <Button
                    type="button"
                    variant={activeFilter === "FILL_IN" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("FILL_IN")}
                    className="h-7 text-xs px-2.5 rounded-full cursor-pointer"
                  >
                    <AlignLeft className="h-3 w-3 mr-1" />
                    Fill In ({counts.FILL_IN})
                  </Button>
                )}
                {counts.MULTIPLE_CHOICE > 0 && (
                  <Button
                    type="button"
                    variant={
                      activeFilter === "MULTIPLE_CHOICE" ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => handleFilterChange("MULTIPLE_CHOICE")}
                    className="h-7 text-xs px-2.5 rounded-full cursor-pointer"
                  >
                    <ListChecks className="h-3 w-3 mr-1" />
                    MCQ ({counts.MULTIPLE_CHOICE})
                  </Button>
                )}
              </div>
            </div>

            {currentResp ? (
              <div className="rounded-xl border border-border/40 bg-card p-4 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-sm font-bold text-card-foreground">
                    Question {originalQuestionNumber}
                  </span>

                  <div className="flex items-center gap-2">
                    {currentScore === currentResp.points &&
                    currentResp.points > 0 ? (
                      <Badge
                        variant="outline"
                        className="border-emerald-500/40 text-emerald-500 bg-emerald-500/10 text-xs font-semibold gap-1"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Correct ({currentScore}/{currentResp.points} pts)
                      </Badge>
                    ) : currentResp.pointsAwarded && currentScore === 0 ? (
                      <Badge
                        variant="outline"
                        className="border-destructive/40 text-destructive bg-destructive/10 text-xs font-semibold gap-1"
                      >
                        <XCircle className="h-3 w-3" />
                        Incorrect (0/{currentResp.points} pts)
                      </Badge>
                    ) : (
                      currentResp.pointsAwarded && (
                        <Badge
                          variant="outline"
                          className="border-amber-500/40 text-amber-500 bg-amber-500/10 text-xs font-semibold"
                        >
                          Partial ({currentScore}/{currentResp.points} pts)
                        </Badge>
                      )
                    )}
                  </div>
                </div>

                <p className="text-sm font-medium text-card-foreground leading-relaxed">
                  {currentResp.questionText}
                </p>

                {currentResp.type === "MULTIPLE_CHOICE" && (
                  <div className="space-y-1.5 pt-1">
                    {currentResp.options?.map((opt) => {
                      const isSelected =
                        currentResp.selectedOptionId === opt.id;
                      const isCorrect = opt.isCorrect;

                      let borderStyle = "border-border/40 bg-card/40";
                      let icon = null;

                      if (isSelected && isCorrect) {
                        borderStyle =
                          "border-emerald-500/50 bg-emerald-500/10 text-emerald-400";
                        icon = (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        );
                      } else if (isSelected && !isCorrect) {
                        borderStyle =
                          "border-destructive/50 bg-destructive/10 text-destructive";
                        icon = (
                          <XCircle className="h-4 w-4 text-destructive shrink-0" />
                        );
                      } else if (isCorrect) {
                        borderStyle =
                          "border-emerald-500/30 bg-emerald-500/5 text-emerald-400/90";
                        icon = (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500/60 shrink-0" />
                        );
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`flex items-center justify-between text-xs p-2.5 rounded-lg border ${borderStyle} transition-colors`}
                        >
                          <div className="flex items-center gap-2">
                            {icon}
                            <span className="font-medium">
                              {opt.optionText}
                            </span>
                          </div>
                          {isSelected && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider opacity-75">
                              Student Choice
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {currentResp.type === "FILL_IN" && (
                  <div className="space-y-2.5 pt-1 text-xs">
                    <div className="p-3 rounded-lg border border-border/40 bg-muted/7 space-y-1">
                      <span className="text-[10px] font-semibold text-card-foreground/50 uppercase tracking-wider block">
                        Student Answer
                      </span>
                      <div className="flex items-center gap-2">
                        {isQuestionCorrect ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-destructive shrink-0" />
                        )}
                        <span className="font-medium text-sm text-card-foreground">
                          {currentResp.writtenAnswer || (
                            <span className="italic text-muted-foreground">
                              No answer provided
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    {currentResp.expectedAnswer && (
                      <div className="text-xs text-card-foreground/70 px-1">
                        Expected Answer:{" "}
                        <span className="font-semibold text-card-foreground">
                          {currentResp.expectedAnswer}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {currentResp.type === "THEORY" && (
                  <div className="space-y-3 pt-1">
                    <div className="p-3 rounded-lg border border-border/50 bg-muted/7 space-y-1.5">
                      <span className="text-[10px] font-semibold text-card-foreground/60 uppercase tracking-wider block">
                        Student Response
                      </span>
                      <p className="text-xs text-card-foreground whitespace-pre-wrap leading-relaxed">
                        {currentResp.writtenAnswer || (
                          <span className="italic text-muted-foreground">
                            No written answer provided.
                          </span>
                        )}
                      </p>
                    </div>

                    {currentResp.expectedAnswer && (
                      <div className="p-2.5 rounded-lg border border-primary/20 bg-primary/5 space-y-1">
                        <span className="text-[10px] font-semibold text-primary uppercase tracking-wider block">
                          Grading Rubric / Model Answer
                        </span>
                        <p className="text-xs text-card-foreground/80 leading-relaxed">
                          {currentResp.expectedAnswer}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-3.5 rounded-xl border border-border/40 bg-muted/7 space-y-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-card-foreground/70">
                      Lecturer Review & Score Override
                    </span>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          currentScore === currentResp.points &&
                          currentResp.points > 0
                            ? "default"
                            : "outline"
                        }
                        className={
                          currentScore === currentResp.points &&
                          currentResp.points > 0
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white border-transparent h-8 text-xs cursor-pointer"
                            : "border-emerald-500/40 text-emerald-500 bg-green-500/10 hover:bg-emerald-500/30 hover:text-card-foreground h-8 text-xs cursor-pointer"
                        }
                        onClick={() =>
                          handleMarkCorrect(
                            currentResp.questionId,
                            currentResp.points,
                          )
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                        Mark Correct ({currentResp.points} pts)
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant={currentScore === 0 ? "destructive" : "outline"}
                        className={
                          currentScore === 0
                            ? "h-8 text-xs cursor-pointer bg-destructive/80 text-card-foreground hover:bg-destructive/50 hover:text-card-foreground"
                            : "border-destructive/40 h-8 text-xs cursor-pointer bg-destructive/20 text-destructive hover:bg-destructive/40 hover:text-card-foreground"
                        }
                        onClick={() =>
                          handleMarkIncorrect(
                            currentResp.questionId,
                            currentResp.points,
                          )
                        }
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" />
                        Mark Incorrect (0 pts)
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-1">
                    <label className="text-xs font-medium text-card-foreground/80">
                      Awarded Points:
                    </label>
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="number"
                        min="0"
                        max={currentResp.points}
                        step="0.5"
                        value={currentScore}
                        onChange={(e) =>
                          handleScoreChange(
                            currentResp.questionId,
                            e.target.value,
                            currentResp.points,
                          )
                        }
                        className="w-20 text-center font-bold text-sm h-8 border-border/40"
                      />
                      <span className="text-xs text-card-foreground/60">
                        / {currentResp.points} pts
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <label className="text-[11px] font-medium text-card-foreground/70">
                      Question Feedback (Optional)
                    </label>
                    <Input
                      placeholder="Comment for this question..."
                      value={questionFeedbacks[currentResp.questionId] || ""}
                      onChange={(e) =>
                        handleFeedbackChange(
                          currentResp.questionId,
                          e.target.value,
                        )
                      }
                      className="text-xs h-8 border-border/40"
                    />
                  </div>
                </div>

                {/* Prev / Next Pagination Controls for Questions */}
                <div className="flex items-center justify-between pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={activeQuestionIndex === 0}
                    onClick={() =>
                      setCurrentIndex((prev) => Math.max(0, prev - 1))
                    }
                    className="cursor-pointer text-xs h-8"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                    Previous
                  </Button>
                  <span className="text-xs text-card-foreground/60">
                    {activeQuestionIndex + 1} of {filteredResponses.length}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      activeQuestionIndex >= filteredResponses.length - 1
                    }
                    onClick={() =>
                      setCurrentIndex((prev) =>
                        Math.min(filteredResponses.length - 1, prev + 1),
                      )
                    }
                    className="cursor-pointer text-xs h-8"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm border border-dashed rounded-xl">
                No questions found matching this filter.
              </div>
            )}

            <div className="space-y-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-semibold text-card-foreground">
                  Final Evaluated Score
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold text-card-foreground">
                    {calculatedTotal}
                  </span>
                  <span className="text-xs text-card-foreground/60">
                    / {maxScore} pts
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-card-foreground/80">
                  Overall Feedback for Student (Optional)
                </label>
                <Textarea
                  value={generalFeedback}
                  onChange={(e) => setGeneralFeedback(e.target.value)}
                  placeholder="Provide general comments or encouragement..."
                  className="min-h-18 text-xs border-border/40 placeholder:text-card-foreground/70"
                />
              </div>

              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving Review...
                  </>
                ) : (
                  "Save Review"
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-muted-foreground text-sm">
            No submission selected.
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
