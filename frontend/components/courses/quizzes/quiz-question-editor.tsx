"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ListChecks,
  AlignLeft,
  BookOpen,
} from "lucide-react";
import type { QuestionTypeEnum } from "@marker/shared";
import type { QuestionDraft } from "@/lib/quiz-utils";

interface QuizQuestionEditorProps {
  question: QuestionDraft;
  index: number;
  onUpdate: (updates: Partial<QuestionDraft>) => void;
  onRemove: () => void;
  onAddOption: () => void;
  onRemoveOption: (optIndex: number) => void;
  onSetCorrectOption: (optIndex: number) => void;
  onOptionTextChange: (optIndex: number, text: string) => void;
}

const TYPE_META: Record<
  QuestionTypeEnum,
  { label: string; icon: React.ElementType }
> = {
  MULTIPLE_CHOICE: { label: "Multiple Choice", icon: ListChecks },
  FILL_IN: { label: "Fill In", icon: AlignLeft },
  THEORY: { label: "Theory", icon: BookOpen },
};

export function QuizQuestionEditor({
  question: q,
  index: qIndex,
  onUpdate,
  onRemove,
  onAddOption,
  onRemoveOption,
  onSetCorrectOption,
  onOptionTextChange,
}: QuizQuestionEditorProps) {
  const meta = TYPE_META[q.type];

  return (
    <div className="p-4 rounded-xl border border-border/40 bg-card space-y-3.5 transition-all shadow-xs mb-4">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-6 w-6 rounded-full bg-card-foreground/30 text-card-foreground text-xs font-semibold flex items-center justify-center">
            {qIndex + 1}
          </span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-muted/30 flex items-center gap-1">
            <meta.icon className="h-3 w-3 text-card-foreground/70" />
            {meta.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-card-foreground/70">Points:</span>
            <Input
              type="number"
              min={0}
              className="h-7 w-16 text-xs text-center px-1 border-border/50"
              value={q.points}
              onChange={(e) =>
                onUpdate({ points: parseFloat(e.target.value) || 0 })
              }
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-card-foreground/70 hover:text-destructive cursor-pointer"
            onClick={onRemove}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Question text */}
      <div className="space-y-1">
        {q.type === "THEORY" ? (
          <Textarea
            placeholder={`Question ${qIndex + 1}...`}
            value={q.questionText}
            onChange={(e) => onUpdate({ questionText: e.target.value })}
            className="text-sm border-border/50 resize-none"
            rows={3}
            required
          />
        ) : (
          <Input
            placeholder={`Question ${qIndex + 1}...`}
            value={q.questionText}
            onChange={(e) => onUpdate({ questionText: e.target.value })}
            className="text-sm border-border/50"
            required
          />
        )}
      </div>

      {/* Type-specific body */}
      {q.type === "MULTIPLE_CHOICE" ? (
        <div className="space-y-2 pl-2 border-l-2 border-border/20">
          <span className="text-xs font-semibold text-card-foreground/70 block">
            Options (select the radio button next to the correct answer)
          </span>

          <div className="space-y-2">
            {q.options.map((opt, optIndex) => (
              <div key={opt.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSetCorrectOption(optIndex)}
                  className={`h-5 w-5 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    opt.isCorrect
                      ? "text-emerald-500 hover:text-emerald-600"
                      : "text-card-foreground/70 hover:text-card-foreground"
                  }`}
                  title={opt.isCorrect ? "Correct Answer" : "Mark as Correct"}
                >
                  {opt.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Circle className="h-4 w-4" />
                  )}
                </button>

                <Input
                  placeholder={`Option ${optIndex + 1}`}
                  value={opt.optionText}
                  onChange={(e) => onOptionTextChange(optIndex, e.target.value)}
                  className="h-8 text-xs flex-1 border-border/70"
                  required
                />

                {q.options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onRemoveOption(optIndex)}
                    className="text-card-foreground/70 hover:text-destructive p-1 rounded transition-colors cursor-pointer"
                    title="Remove option"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onAddOption}
            className="h-7 text-xs gap-1 text-card-foreground mt-1 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>Add Option</span>
          </Button>
        </div>
      ) : q.type === "FILL_IN" ? (
        <div className="space-y-2 pl-2 border-l-2 border-border/20">
          <span className="text-xs font-semibold text-card-foreground/70 block">
            Expected answer{" "}
            <span className="font-normal text-card-foreground/50">
              (used for auto-grading — leave blank for manual)
            </span>
          </span>
          <Input
            placeholder="e.g. Turing Machine"
            value={q.expectedAnswer ?? ""}
            onChange={(e) =>
              onUpdate({ expectedAnswer: e.target.value || null })
            }
            className="h-8 text-xs border-border/50"
          />
        </div>
      ) : (
        /* THEORY */
        <div className="space-y-2 pl-2 border-l-2 border-border/20">
          <span className="text-xs font-semibold text-card-foreground/70 block">
            Answer guide / rubric{" "}
            <span className="font-normal text-card-foreground/50">
              (optional — shown to the grader, not the student)
            </span>
          </span>
          <Textarea
            placeholder="Describe what a correct answer should cover, or paste a model answer for the grader to compare against..."
            value={q.expectedAnswer ?? ""}
            onChange={(e) =>
              onUpdate({ expectedAnswer: e.target.value || null })
            }
            rows={3}
            className="text-xs resize-none border-border/50 placeholder:text-card-foreground/40"
          />
        </div>
      )}
    </div>
  );
}
