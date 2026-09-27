import { QuestionTypeEnum } from "@marker/shared";
import { genId } from "@/lib/utils";

export interface QuestionDraft {
  id: string;
  type: QuestionTypeEnum;
  questionText: string;
  expectedAnswer: string | null;
  points: number;
  options: {
    id: string;
    optionText: string;
    isCorrect: boolean;
  }[];
}

const OPTION_KEYS = ["A", "B", "C", "D"] as const;

export function parseCsv(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(",").map((v) => v.trim());
    return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? ""]));
  });
}

export function rowsToQuestions(rows: Record<string, string>[]): {
  questions: QuestionDraft[];
  skipped: number;
} {
  const questions: QuestionDraft[] = [];
  let skipped = 0;

  for (const raw of rows) {
    const type = (
      raw.type ??
      raw.Type ??
      raw.question_type ??
      raw.questionType ??
      ""
    ).toUpperCase() as QuestionTypeEnum;

    const questionText =
      raw.questionText ??
      raw.question_text ??
      raw.QuestionText ??
      raw.question ??
      raw.Question ??
      "";

    const points = parseFloat(
      raw.points ?? raw.Points ?? raw.mark ?? raw.marks ?? "1",
    );

    if (
      (type !== "MULTIPLE_CHOICE" && type !== "FILL_IN" && type !== "THEORY") ||
      !questionText ||
      isNaN(points)
    ) {
      skipped++;
      continue;
    }

    let options: QuestionDraft["options"] = [];

    if (type === "MULTIPLE_CHOICE") {
      const correctLetter = (
        raw.correct ??
        raw.Correct ??
        raw.answer ??
        raw.Answer ??
        ""
      ).toUpperCase();

      for (const letter of OPTION_KEYS) {
        const text =
          raw[`option${letter}`] ??
          raw[`Option${letter}`] ??
          raw[`option_${letter.toLowerCase()}`] ??
          "";
        if (text)
          options.push({
            id: genId(),
            optionText: text,
            isCorrect: correctLetter === letter,
          });
      }

      if (options.length < 2) {
        skipped++;
        continue;
      }
    }

    questions.push({
      id: genId(),
      type,
      questionText,
      expectedAnswer: null,
      points,
      options,
    });
  }

  return { questions, skipped };
}

export function makeDraft(type: QuestionTypeEnum): QuestionDraft {
  return {
    id: genId(),
    type,
    questionText: "",
    expectedAnswer: null,
    points: 1,
    options:
      type === "MULTIPLE_CHOICE"
        ? [
            { id: genId(), optionText: "", isCorrect: true },
            { id: genId(), optionText: "", isCorrect: false },
          ]
        : [],
  };
}
