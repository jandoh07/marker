import { useCallback, useEffect, useRef, useState } from "react";
import type { QuestionTypeEnum } from "@marker/shared";
import { genId } from "@/lib/utils";
import { makeDraft, type QuestionDraft } from "@/lib/quiz-utils";

export function useQuizDraft() {
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [viewIndex, setViewIndex] = useState(0);
  const [draft, setDraft] = useState<QuestionDraft | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever add-mode is entered
  useEffect(() => {
    if (draft !== null) {
      scrollAreaRef.current?.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [draft]);

  const startAdding = useCallback((type: QuestionTypeEnum) => {
    setDraft(makeDraft(type));
  }, []);

  const cancelDraft = useCallback(() => setDraft(null), []);

  const confirmDraft = useCallback(() => {
    if (!draft) return;
    setQuestions((prev) => {
      const next = [...prev, draft];
      setViewIndex(next.length - 1);
      return next;
    });
    setDraft(null);
  }, [draft]);

  const updateDraft = useCallback(
    (updates: Partial<QuestionDraft>) =>
      setDraft((prev) => (prev ? { ...prev, ...updates } : prev)),
    [],
  );

  const addDraftOption = useCallback(
    () =>
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              options: [
                ...prev.options,
                { id: genId(), optionText: "", isCorrect: false },
              ],
            }
          : prev,
      ),
    [],
  );

  const removeDraftOption = useCallback(
    (oi: number) =>
      setDraft((prev) =>
        prev
          ? { ...prev, options: prev.options.filter((_, i) => i !== oi) }
          : prev,
      ),
    [],
  );

  const setDraftCorrectOption = useCallback(
    (oi: number) =>
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              options: prev.options.map((opt, i) => ({
                ...opt,
                isCorrect: i === oi,
              })),
            }
          : prev,
      ),
    [],
  );

  const changeDraftOptionText = useCallback(
    (oi: number, text: string) =>
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              options: prev.options.map((opt, i) =>
                i === oi ? { ...opt, optionText: text } : opt,
              ),
            }
          : prev,
      ),
    [],
  );

  const removeQuestion = useCallback((i: number) => {
    setQuestions((prev) => {
      const next = prev.filter((_, idx) => idx !== i);
      setViewIndex((v) => Math.min(v, Math.max(0, next.length - 1)));
      return next;
    });
  }, []);

  const updateQuestion = useCallback(
    (i: number, updates: Partial<QuestionDraft>) =>
      setQuestions((prev) =>
        prev.map((q, idx) => (idx === i ? { ...q, ...updates } : q)),
      ),
    [],
  );

  const addOption = useCallback(
    (qi: number) =>
      setQuestions((prev) =>
        prev.map((q, i) =>
          i !== qi
            ? q
            : {
                ...q,
                options: [
                  ...q.options,
                  { id: genId(), optionText: "", isCorrect: false },
                ],
              },
        ),
      ),
    [],
  );

  const removeOption = useCallback(
    (qi: number, oi: number) =>
      setQuestions((prev) =>
        prev.map((q, i) =>
          i !== qi
            ? q
            : { ...q, options: q.options.filter((_, idx) => idx !== oi) },
        ),
      ),
    [],
  );

  const setCorrectOption = useCallback(
    (qi: number, oi: number) =>
      setQuestions((prev) =>
        prev.map((q, i) =>
          i !== qi
            ? q
            : {
                ...q,
                options: q.options.map((opt, idx) => ({
                  ...opt,
                  isCorrect: idx === oi,
                })),
              },
        ),
      ),
    [],
  );

  const changeOptionText = useCallback(
    (qi: number, oi: number, text: string) =>
      setQuestions((prev) =>
        prev.map((q, i) =>
          i !== qi
            ? q
            : {
                ...q,
                options: q.options.map((opt, idx) =>
                  idx === oi ? { ...opt, optionText: text } : opt,
                ),
              },
        ),
      ),
    [],
  );

  const importQuestions = useCallback((imported: QuestionDraft[]) => {
    setQuestions((prev) => {
      setViewIndex(prev.length);
      return [...prev, ...imported];
    });
  }, []);

  const reset = useCallback(() => {
    setQuestions([]);
    setViewIndex(0);
    setDraft(null);
  }, []);

  const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);

  return {
    questions,
    viewIndex,
    setViewIndex,
    draft,
    totalPoints,
    scrollAreaRef,
    isAdding: draft !== null,
    activeQuestion: questions[viewIndex] ?? null,
    startAdding,
    cancelDraft,
    confirmDraft,
    updateDraft,
    addDraftOption,
    removeDraftOption,
    setDraftCorrectOption,
    changeDraftOptionText,
    removeQuestion,
    updateQuestion,
    addOption,
    removeOption,
    setCorrectOption,
    changeOptionText,
    importQuestions,
    reset,
  };
}
