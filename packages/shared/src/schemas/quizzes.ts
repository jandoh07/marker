import { z } from "zod";

export const QuestionType = z.enum(["MULTIPLE_CHOICE", "FILL_IN", "THEORY"]);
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
  expectedAnswer: z.string().nullable().optional(),
  points: z.number().min(0).default(1),
  order: z.number().int().min(0).default(0),
  options: z.array(createQuizOptionSchema).optional(),
});

export const createQuizSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().nullable().optional(),
  durationMins: z.number().int().min(1, "Duration must be at least 1 minute"),
  startTime: z.iso.datetime().nullable().optional(),
  dueDate: z.iso.datetime(),
  questions: z.array(createQuizQuestionSchema).optional(),
});

export const updateQuizSchema = createQuizSchema.partial();

export const saveQuizResponseSchema = z.object({
  selectedOptionId: z.string().nullable().optional(),
  writtenAnswer: z.string().nullable().optional(),
});

export const submitQuizAttemptSchema = z.object({}).optional().default({});

export const gradeQuizResponseSchema = z.object({
  pointsAwarded: z.number().min(0),
  feedback: z.string().nullable().optional(),
});

export const quizOptionResponseSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  optionText: z.string(),
  isCorrect: z.boolean().optional(),
  order: z.number().int(),
});

export const quizQuestionResponseSchema = z.object({
  id: z.uuid(),
  quizId: z.uuid(),
  type: QuestionType,
  questionText: z.string(),
  expectedAnswer: z.string().nullable(),
  points: z.number(),
  order: z.number().int(),
  createdAt: z.iso.datetime(),
  options: z.array(quizOptionResponseSchema).optional(),
});

export const AttemptStatus = z.enum(["IN_PROGRESS", "SUBMITTED", "GRADED"]);

export const quizResponseItemSchema = z.object({
  id: z.uuid(),
  attemptId: z.uuid(),
  questionId: z.uuid(),
  selectedOptionId: z.uuid().nullable().optional(),
  writtenAnswer: z.string().nullable().optional(),
  pointsAwarded: z.number().nullable().optional(),
  feedback: z.string().nullable().optional(),
  gradedAt: z.iso.datetime().nullable().optional(),
});

export const quizAttemptResponseSchema = z.object({
  id: z.uuid(),
  quizId: z.uuid(),
  studentId: z.uuid(),
  status: AttemptStatus,
  score: z.number().nullable(),
  maxScore: z.number(),
  startedAt: z.iso.datetime(),
  submittedAt: z.iso.datetime().nullable(),
  responses: z.array(quizResponseItemSchema).optional(),
});

export const quizResponseSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string().nullable(),
  durationMins: z.number().int(),
  startTime: z.iso.datetime().nullable(),
  dueDate: z.iso.datetime(),
  courseOfferingId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  questions: z.array(quizQuestionResponseSchema).optional(),
  _count: z
    .object({
      questions: z.number().int().optional(),
      attempts: z.number().int().optional(),
    })
    .optional(),
  totalPoints: z.number().optional(),
  attempt: quizAttemptResponseSchema.nullable().optional(),
});

export const globalQuizItemSchema = quizResponseSchema.extend({
  courseOffering: z
    .object({
      id: z.string(),
      course: z.object({
        id: z.string(),
        name: z.string(),
        code: z.string(),
      }),
    })
    .optional(),
});

export const globalQuizListResponseSchema = z.object({
  data: z.array(globalQuizItemSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const quizSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: quizResponseSchema,
});

export const quizListResponseSchema = z.object({
  data: z.array(quizResponseSchema),
});

export const quizAttemptSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: quizAttemptResponseSchema,
});

export const quizAttemptListResponseSchema = z.object({
  data: z.array(quizAttemptResponseSchema),
});

export const quizResponseItemSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: quizResponseItemSchema,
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
export type GlobalQuizItem = z.infer<typeof globalQuizItemSchema>;
export type GlobalQuizListResponse = z.infer<
  typeof globalQuizListResponseSchema
>;
