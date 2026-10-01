"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { QuizResponse } from "@marker/shared";
import { useUpdateQuiz } from "@/hooks/use-quizzes";
import { QuizDetailsForm } from "./quiz-details-form";

interface EditQuizDialogProps {
  courseId: string;
  quiz: QuizResponse;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function toDatetimeLocal(isoStr?: string | null): string {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => n.toString().padStart(2, "0");
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const mins = pad(d.getMinutes());
  return `${year}-${month}-${day}T${hours}:${mins}`;
}

export function EditQuizDialog({
  courseId,
  quiz,
  open,
  onOpenChange,
}: EditQuizDialogProps) {
  const updateQuiz = useUpdateQuiz(courseId, quiz.id);

  const [title, setTitle] = useState(quiz.title);
  const [description, setDescription] = useState(quiz.description || "");
  const [durationMins, setDurationMins] = useState(
    quiz.durationMins.toString(),
  );
  const [startTime, setStartTime] = useState(toDatetimeLocal(quiz.startTime));
  const [dueDate, setDueDate] = useState(toDatetimeLocal(quiz.dueDate));
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTitle(quiz.title);
      setDescription(quiz.description || "");
      setDurationMins(quiz.durationMins.toString());
      setStartTime(toDatetimeLocal(quiz.startTime));
      setDueDate(toDatetimeLocal(quiz.dueDate));
      setSubmitError(null);
    }
  }, [open, quiz]);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    try {
      await updateQuiz.mutateAsync({
        title: title.trim(),
        description: description.trim() || null,
        durationMins: parseInt(durationMins, 10),
        startTime: startTime ? new Date(startTime).toISOString() : null,
        dueDate: new Date(dueDate).toISOString(),
      });

      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update quiz.";
      setSubmitError(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl md:min-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Edit Quiz</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-2">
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

          {submitError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {submitError}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateQuiz.isPending}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateQuiz.isPending}
              className="cursor-pointer"
            >
              {updateQuiz.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
