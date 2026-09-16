import { z } from "zod";

export const QuestionType = z.enum(["MULTIPLE_CHOICE", "SHORT_ANSWER"]);
export type QuestionTypeEnum = z.infer<typeof QuestionType>;

export const createQuizOptionSchema = z.object({
  id: z.string().optional(),
  optionText: z.string().min(1, "Option text is required"),
  isCorrect: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const createQuizQuestionSchema = z.object({
  id: z.string().optional(),
  type: QuestionType,
  questionText: z.string().min(1, "Question text is required"),
  points: z.number().min(0).default(1),
  order: z.number().int().min(0).default(0),
  options: z.array(createQuizOptionSchema).optional(),
});

export const createQuizSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().nullable().optional(),
  durationMins: z.number().int().min(1, "Duration must be at least 1 minute"),
  dueDate: z.iso.datetime(),
  questions: z.array(createQuizQuestionSchema).optional(),
});

export const updateQuizSchema = createQuizSchema.partial();

export const saveQuizResponseSchema = z.object({
  selectedOptionId: z.string().nullable().optional(),
  writtenAnswer: z.string().nullable().optional(),
});

export const submitQuizAttemptSchema = z.object({});

export const gradeQuizResponseSchema = z.object({
  pointsAwarded: z.number().min(0),
  feedback: z.string().nullable().optional(),
});

export const quizOptionResponseSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  optionText: z.string(),
  isCorrect: z.boolean(),
  order: z.number().int(),
});

export const quizQuestionResponseSchema = z.object({
  id: z.uuid(),
  quizId: z.uuid(),
  type: QuestionType,
  questionText: z.string(),
  points: z.number(),
  order: z.number().int(),
  createdAt: z.iso.datetime(),
  options: z.array(quizOptionResponseSchema).optional(),
});

export const quizResponseSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string().nullable(),
  durationMins: z.number().int(),
  dueDate: z.iso.datetime(),
  courseOfferingId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  questions: z.array(quizQuestionResponseSchema).optional(),
});

export const quizSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: quizResponseSchema,
});

export const quizListResponseSchema = z.object({
  data: z.array(quizResponseSchema),
});

export const AttemptStatus = z.enum(["IN_PROGRESS", "SUBMITTED", "GRADED"]);

export const quizAttemptResponseSchema = z.object({
  id: z.uuid(),
  quizId: z.uuid(),
  studentId: z.uuid(),
  status: AttemptStatus,
  score: z.number().nullable(),
  maxScore: z.number(),
  startedAt: z.iso.datetime(),
  submittedAt: z.iso.datetime().nullable(),
});

export const quizAttemptSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: quizAttemptResponseSchema,
});

export const quizAttemptListResponseSchema = z.object({
  data: z.array(quizAttemptResponseSchema),
});

export const quizResponseItemSchema = z.object({
  id: z.uuid(),
  attemptId: z.uuid(),
  questionId: z.uuid(),
  selectedOptionId: z.uuid().nullable(),
  writtenAnswer: z.string().nullable(),
  pointsAwarded: z.number().nullable(),
  feedback: z.string().nullable(),
  gradedAt: z.iso.datetime().nullable(),
});

export const quizResponseItemSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: quizResponseItemSchema,
});

export const quizImportResultSchema = z.object({
  created: z.number().int(),
  skipped: z.number().int(),
  errors: z.array(
    z.object({
      row: z.number().int(),
      data: z.record(z.string(), z.string()),
      messages: z.array(z.string()),
    }),
  ),
});

export const quizImportResultResponseSchema = z.object({
  message: z.string().optional(),
  data: quizImportResultSchema,
});

export type CreateQuizRequest = z.infer<typeof createQuizSchema>;
export type UpdateQuizRequest = z.infer<typeof updateQuizSchema>;
export type SaveQuizResponseRequest = z.infer<typeof saveQuizResponseSchema>;
export type SubmitQuizAttemptRequest = z.infer<typeof submitQuizAttemptSchema>;
export type GradeQuizResponseRequest = z.infer<typeof gradeQuizResponseSchema>;
export type QuizResponse = z.infer<typeof quizResponseSchema>;
export type QuizSingleResponse = z.infer<typeof quizSingleResponseSchema>;
export type QuizListResponse = z.infer<typeof quizListResponseSchema>;
export type QuizAttemptResponse = z.infer<typeof quizAttemptResponseSchema>;
export type QuizAttemptSingleResponse = z.infer<
  typeof quizAttemptSingleResponseSchema
>;
export type QuizAttemptListResponse = z.infer<
  typeof quizAttemptListResponseSchema
>;
export type QuizResponseItem = z.infer<typeof quizResponseItemSchema>;
export type QuizResponseItemSingleResponse = z.infer<
  typeof quizResponseItemSingleResponseSchema
>;
export type QuizImportResult = z.infer<typeof quizImportResultSchema>;
export type QuizImportResultResponse = z.infer<
  typeof quizImportResultResponseSchema
>;
