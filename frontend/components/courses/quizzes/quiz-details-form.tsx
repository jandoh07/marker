"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Clock, Calendar, CalendarClock } from "lucide-react";

interface QuizDetailsFormProps {
  title: string;
  onTitleChange: (v: string) => void;
  description: string;
  onDescriptionChange: (v: string) => void;
  durationMins: string;
  onDurationChange: (v: string) => void;
  startTime: string;
  onStartTimeChange: (v: string) => void;
  dueDate: string;
  onDueDateChange: (v: string) => void;
}

export function QuizDetailsForm({
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  durationMins,
  onDurationChange,
  startTime,
  onStartTimeChange,
  dueDate,
  onDueDateChange,
}: QuizDetailsFormProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="quiz-title" className="text-sm font-semibold">
          Quiz Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="quiz-title"
          placeholder="e.g. Midterm Examination: Relational Algebra & SQL"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="quiz-description" className="text-sm font-semibold">
          Description &amp; Instructions
        </Label>
        <Textarea
          id="quiz-description"
          placeholder="Provide instructions, topics covered, or rules (e.g. closed book, no external notes)..."
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          rows={3}
          className="resize-none placeholder:text-card-foreground/70"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label
            htmlFor="quiz-duration"
            className="text-sm font-semibold flex items-center gap-1.5"
          >
            <Clock className="h-3.5 w-3.5 text-card-foreground/70" />
            Duration (mins) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="quiz-duration"
            type="number"
            min={1}
            placeholder="30"
            value={durationMins}
            onChange={(e) => onDurationChange(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="quiz-start-time"
            className="text-sm font-semibold flex items-center gap-1.5"
          >
            <CalendarClock className="h-3.5 w-3.5 text-card-foreground/70" />
            Available From
          </Label>
          <Input
            id="quiz-start-time"
            type="datetime-local"
            value={startTime}
            onChange={(e) => onStartTimeChange(e.target.value)}
          />
          <p className="text-[11px] text-card-foreground/70 leading-tight">
            Students can&apos;t see the quiz before this time. Leave blank to
            make it available immediately.
          </p>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="quiz-due-date"
            className="text-sm font-semibold flex items-center gap-1.5"
          >
            <Calendar className="h-3.5 w-3.5 text-card-foreground/70" />
            Due Date &amp; Time <span className="text-destructive">*</span>
          </Label>
          <Input
            id="quiz-due-date"
            type="datetime-local"
            value={dueDate}
            onChange={(e) => onDueDateChange(e.target.value)}
            required
          />
        </div>
      </div>
    </div>
  );
}
