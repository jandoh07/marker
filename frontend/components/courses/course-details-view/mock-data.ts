import type {
  AssignmentItem,
  QuizAttempt,
  QuizItem,
} from "./types";
import type { CourseOffering } from "@marker/shared";

// ─── Course Offering ────────────────────────────────────────────────────────

export const mockCourseOffering: CourseOffering = {
  id: "offering-1",
  courseId: "course-1",
  termId: "term-1",
  lecturerId: "user-lecturer-1",
  course: {
    id: "course-1",
    name: "Introduction to Databases",
    code: "CS201",
    description:
      "This course covers the fundamentals of database management systems. Topics include data modeling, relational algebra, SQL querying, transaction processing, concurrency control, and query optimization.",
  },
  term: {
    id: "term-1",
    name: "First Semester 2025/2026",
    startDate: "2025-09-01T00:00:00Z",
    endDate: "2026-01-31T00:00:00Z",
  },
  lecturer: {
    id: "user-lecturer-1",
    firstName: "Kwame",
    lastName: "Mensah",
    email: "k.mensah@uni.edu",
    schoolId: null,
  },
  enrollmentsCount: 42,
  createdAt: "2025-09-01T00:00:00Z",
};

// ─── Assignments ─────────────────────────────────────────────────────────────

export const mockAssignments: AssignmentItem[] = [
  {
    id: "asg-1",
    title: "Assignment 1: ER Schema Design & Modeling",
    description:
      "Design a complete ER diagram for a university registration system, then convert it to a relational schema.",
    maxScore: 50,
    dueDate: "2026-09-12T23:59:00Z",
    submission: {
      id: "sub-1",
      fileUrl: "#",
      submittedAt: "2026-09-10T14:30:00Z",
      grade: 48,
      feedback: "Excellent work on the normalization section.",
      gradedAt: "2026-09-13T10:00:00Z",
    },
  },
  {
    id: "asg-2",
    title: "Assignment 2: Complex SQL Queries & Aggregations",
    description:
      "Write advanced SQL queries using window functions, CTEs, and aggregate operations on a provided dataset.",
    maxScore: 100,
    dueDate: "2026-09-26T23:59:00Z",
    submission: {
      id: "sub-2",
      fileUrl: "#",
      submittedAt: "2026-09-25T20:00:00Z",
      grade: null,
      feedback: null,
      gradedAt: null,
    },
  },
  {
    id: "asg-3",
    title: "Assignment 3: Normalization & BCNF Decomposition",
    description:
      "Apply 1NF, 2NF, 3NF, and BCNF normalization rules to a set of denormalized relation schemas.",
    maxScore: 80,
    dueDate: "2026-10-10T23:59:00Z",
    submission: null,
  },
];

// ─── Quizzes ─────────────────────────────────────────────────────────────────

export const mockQuizzes: QuizItem[] = [
  {
    id: "quiz-1",
    title: "Quiz 1: ER Modeling & Relational Algebra",
    description: "Covers entity-relationship diagrams and relational algebra.",
    durationMins: 20,
    dueDate: "2026-09-15T23:59:00Z",
    questions: Array.from({ length: 15 }),
    attempt: {
      id: "attempt-1",
      status: "GRADED",
      score: 14,
      maxScore: 15,
      submittedAt: "2026-09-15T18:00:00Z",
    },
  },
  {
    id: "quiz-2",
    title: "Quiz 2: SQL Subqueries, Joins & Indexing",
    description: "Tests understanding of advanced SQL and index strategies.",
    durationMins: 30,
    dueDate: "2026-10-02T23:59:00Z",
    questions: Array.from({ length: 20 }),
    attempt: null,
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function getAssignmentStatus(assignment: AssignmentItem) {
  if (!assignment.submission) return "NOT_SUBMITTED";
  if (assignment.submission.grade !== null) return "GRADED";
  return "SUBMITTED";
}

export function assignmentStatusMeta(status: string) {
  switch (status) {
    case "GRADED":
      return {
        label: "Graded",
        color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
      };
    case "SUBMITTED":
      return {
        label: "Submitted",
        color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
      };
    default:
      return {
        label: "Not Submitted",
        color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
      };
  }
}

export function quizStatusMeta(attempt: QuizAttempt | null) {
  if (!attempt)
    return {
      label: "Available",
      color: "text-primary bg-primary/10 border-primary/20",
    };
  if (attempt.status === "GRADED")
    return {
      label: "Graded",
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    };
  return {
    label: "Submitted",
    color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  };
}
