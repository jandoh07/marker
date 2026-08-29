// ─── Resources (imported from @marker/shared) ───────────────────────────────
// ─── Assignments (no shared schema yet) ─────────────────────────────────────

export interface AssignmentSubmission {
  id: string;
  fileUrl: string;
  submittedAt: string;
  grade: number | null;
  feedback: string | null;
  gradedAt: string | null;
}

export interface AssignmentItem {
  id: string;
  title: string;
  description: string;
  maxScore: number;
  dueDate: string;
  submission: AssignmentSubmission | null;
}

// ─── Quizzes (no shared schema yet) ─────────────────────────────────────────

export interface QuizAttempt {
  id: string;
  status: "SUBMITTED" | "GRADED";
  score: number | null;
  maxScore: number;
  submittedAt: string;
}

export interface QuizItem {
  id: string;
  title: string;
  description?: string;
  durationMins: number;
  dueDate: string;
  questions: unknown[];
  attempt: QuizAttempt | null;
}
