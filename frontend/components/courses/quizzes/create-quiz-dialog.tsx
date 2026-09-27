"use client";

import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  AlignLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  HelpCircle,
  ListChecks,
  Loader2,
  Plus,
  Upload,
  X,
} from "lucide-react";
import { useCreateQuiz } from "@/hooks/use-quizzes";
import { useQuizDraft } from "@/hooks/use-quiz-draft";
import { QuizDetailsForm } from "./quiz-details-form";
import { QuizQuestionEditor } from "./quiz-question-editor";
import { parseCsv, rowsToQuestions } from "@/lib/quiz-utils";

interface CreateQuizDialogProps {
  courseId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateQuizDialog({
  courseId: offeringId,
  open,
  onOpenChange,
}: CreateQuizDialogProps) {
  const createQuiz = useCreateQuiz(offeringId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMins, setDurationMins] = useState("30");
  const [startTime, setStartTime] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [csvMsg, setCsvMsg] = useState<string | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const quizDraft = useQuizDraft();

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDurationMins("30");
    setStartTime("");
    setDueDate("");
    setCsvMsg(null);
    if (csvInputRef.current) csvInputRef.current.value = "";
    quizDraft.reset();
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    try {
      await createQuiz.mutateAsync({
        title,
        description: description || null,
        durationMins: parseInt(durationMins, 10),
        startTime: startTime ? new Date(startTime).toISOString() : null,
        dueDate: new Date(dueDate).toISOString(),
        questions: quizDraft.questions.map((q, idx) => ({
          type: q.type,
          questionText: q.questionText,
          expectedAnswer: q.expectedAnswer ?? null,
          points: q.points,
          order: idx,
          options: q.options.map((opt, oi) => ({
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
            order: oi,
          })),
        })),
      });

      onOpenChange(false);
      resetForm();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to create quiz.",
      );
    }
  };

  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const { questions: imported, skipped } = rowsToQuestions(parseCsv(text));
      if (imported.length === 0) {
        setCsvMsg("No valid questions found in CSV.");
      } else {
        quizDraft.importQuestions(imported);
        setCsvMsg(
          `${imported.length} question${imported.length !== 1 ? "s" : ""} imported${skipped > 0 ? ` (${skipped} skipped)` : ""}`,
        );
      }
      if (csvInputRef.current) csvInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl md:min-w-2xl lg:min-w-3xl max-h-[95vh] overflow-hidden flex flex-col gap-6 p-0">
        <DialogHeader className="px-4 pt-4">
          <DialogTitle className="text-xl font-bold">Create Quiz</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-6 flex-1 overflow-hidden"
        >
          <div
            ref={quizDraft.scrollAreaRef}
            className="space-y-6 overflow-y-auto custom-scrollbar px-4"
          >
            <QuizDetailsForm
              title={title}
              onTitleChange={setTitle}
              description={description}
              onDescriptionChange={setDescription}
              durationMins={durationMins}
              onDurationChange={setDurationMins}
              startTime={startTime}
              onStartTimeChange={setStartTime}
              dueDate={dueDate}
              onDueDateChange={setDueDate}
            />
            <div className="space-y-4 pt-2 border-t border-border/70">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold flex items-center gap-2">
                    <span>Questions</span>
                    {quizDraft.questions.length > 0 && (
                      <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-card-foreground/10 text-card-foreground border border-primary/20">
                        {quizDraft.questions.length}{" "}
                        {quizDraft.questions.length === 1
                          ? "question"
                          : "questions"}{" "}
                        • {quizDraft.totalPoints} pts total
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-card-foreground/70 mt-0.5">
                    {quizDraft.isAdding
                      ? "Fill in the question details, then confirm to save it."
                      : "Add questions now or create the quiz and bulk import from CSV later."}
                  </p>
                </div>
                {quizDraft.isAdding ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={quizDraft.cancelDraft}
                      className="gap-1.5 text-xs h-8 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Discard
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={quizDraft.confirmDraft}
                      className="gap-1.5 text-xs h-8 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirm Question
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-1.5 text-xs h-8 cursor-pointer text-card"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add Question</span>
                            <ChevronDown className="h-3 w-3" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem
                          className="gap-2 cursor-pointer"
                          onClick={() =>
                            quizDraft.startAdding("MULTIPLE_CHOICE")
                          }
                        >
                          <ListChecks className="h-4 w-4 text-card-foreground/70" />
                          Multiple Choice
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="gap-2 cursor-pointer"
                          onClick={() => quizDraft.startAdding("FILL_IN")}
                        >
                          <AlignLeft className="h-4 w-4 text-card-foreground/70" />
                          Fill In
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="gap-2 cursor-pointer"
                          onClick={() => quizDraft.startAdding("THEORY")}
                        >
                          <BookOpen className="h-4 w-4 text-card-foreground/70" />
                          Theory
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <input
                      ref={csvInputRef}
                      type="file"
                      accept=".csv"
                      className="hidden"
                      onChange={handleCsvChange}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs h-8 cursor-pointer text-card"
                      onClick={() => csvInputRef.current?.click()}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Import CSV</span>
                    </Button>
                  </div>
                )}
              </div>
              {csvMsg && !quizDraft.isAdding && (
                <div className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg border border-border/60 bg-muted/30 text-card-foreground/70">
                  <span>{csvMsg}</span>
                  <button
                    type="button"
                    onClick={() => setCsvMsg(null)}
                    className="shrink-0 hover:text-foreground transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {quizDraft.isAdding ? (
                <QuizQuestionEditor
                  question={quizDraft.draft!}
                  index={quizDraft.questions.length}
                  onUpdate={quizDraft.updateDraft}
                  onRemove={quizDraft.cancelDraft}
                  onAddOption={quizDraft.addDraftOption}
                  onRemoveOption={quizDraft.removeDraftOption}
                  onSetCorrectOption={quizDraft.setDraftCorrectOption}
                  onOptionTextChange={quizDraft.changeDraftOptionText}
                />
              ) : quizDraft.questions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center border border-dashed border-border/80 rounded-xl bg-card/40 p-4">
                  <HelpCircle className="h-8 w-8 text-card-foreground/70 mb-2" />
                  <p className="text-sm font-medium text-card-foreground/70">
                    No questions added yet
                  </p>
                  <p className="text-xs text-card-foreground/70 mt-1 max-w-sm">
                    You can create the quiz shell now and add questions later,
                    or use &ldquo;Add Question&rdquo; above to start building.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 cursor-pointer"
                      disabled={quizDraft.viewIndex === 0}
                      onClick={() => quizDraft.setViewIndex((v) => v - 1)}
                      title="Previous question"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <span className="text-xs text-card-foreground/70 font-medium tabular-nums">
                      Question {quizDraft.viewIndex + 1} of{" "}
                      {quizDraft.questions.length}
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 cursor-pointer"
                      disabled={
                        quizDraft.viewIndex === quizDraft.questions.length - 1
                      }
                      onClick={() => quizDraft.setViewIndex((v) => v + 1)}
                      title="Next question"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>

                  {quizDraft.activeQuestion && (
                    <QuizQuestionEditor
                      key={quizDraft.activeQuestion.id}
                      question={quizDraft.activeQuestion}
                      index={quizDraft.viewIndex}
                      onUpdate={(updates) =>
                        quizDraft.updateQuestion(quizDraft.viewIndex, updates)
                      }
                      onRemove={() =>
                        quizDraft.removeQuestion(quizDraft.viewIndex)
                      }
                      onAddOption={() =>
                        quizDraft.addOption(quizDraft.viewIndex)
                      }
                      onRemoveOption={(oi) =>
                        quizDraft.removeOption(quizDraft.viewIndex, oi)
                      }
                      onSetCorrectOption={(oi) =>
                        quizDraft.setCorrectOption(quizDraft.viewIndex, oi)
                      }
                      onOptionTextChange={(oi, text) =>
                        quizDraft.changeOptionText(
                          quizDraft.viewIndex,
                          oi,
                          text,
                        )
                      }
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="mt-2 flex flex-col gap-2 border-t border-border/70 pt-4 pb-10 w-full mx-auto">
            {submitError && (
              <p className="text-xs text-destructive text-center w-full">
                {submitError}
              </p>
            )}
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={createQuiz.isPending}
                className="cursor-pointer text-card"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createQuiz.isPending}
                className="gap-1.5 cursor-pointer"
              >
                {createQuiz.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <FileQuestion className="h-4 w-4" />
                    <span>Create Quiz</span>
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
