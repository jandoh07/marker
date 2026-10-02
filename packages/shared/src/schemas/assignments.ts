import { z } from "zod";
import { userResponseSchema } from "./user.ts";

export const assignmentAttachmentSchema = z.object({
  url: z.string(),
  name: z.string(),
  size: z.number(),
  type: z.string(),
});

export const createAssignmentSchema = z.object({
  title: z
    .string({ message: "Title is required." })
    .min(1, "Title cannot be empty."),
  description: z.string().optional().nullable(),
  attachments: z.array(assignmentAttachmentSchema).optional().nullable(),
  maxScore: z.number().nonnegative().optional(),
  dueDate: z.iso.datetime(),
});

export const updateAssignmentSchema = createAssignmentSchema.partial();

export const assignmentSubmissionSchema = z.object({
  id: z.uuid(),
  assignmentId: z.uuid(),
  studentId: z.uuid(),
  student: userResponseSchema
    .pick({
      id: true,
      schoolId: true,
      firstName: true,
      lastName: true,
      email: true,
    })
    .optional(),
  description: z.string().nullable(),
  attachments: z.any().nullable(),
  submittedAt: z.iso.datetime(),
  grade: z.number().nullable(),
  feedback: z.string().nullable(),
  gradedAt: z.iso.datetime().nullable(),
});

export const assignmentSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string().nullable(),
  attachments: z.array(assignmentAttachmentSchema).nullable(),
  maxScore: z.number(),
  dueDate: z.iso.datetime(),
  courseOfferingId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  submissions: z.array(assignmentSubmissionSchema).optional(),
});

export const globalAssignmentItemSchema = assignmentSchema.extend({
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
  _count: z.object({ submissions: z.number().int().optional() }).optional(),
});

export const globalAssignmentListResponseSchema = z.object({
  data: z.array(globalAssignmentItemSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const assignmentListResponseSchema = z.object({
  data: z.array(assignmentSchema),
});

export const assignmentSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: assignmentSchema,
});

export const assignmentSubmissionListResponseSchema = z.object({
  data: z.array(assignmentSubmissionSchema),
});

export const assignmentSubmissionSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: assignmentSubmissionSchema,
});

export const submitAssignmentSchema = z.object({
  description: z.string().optional().nullable(),
  attachments: z.array(assignmentAttachmentSchema).optional().nullable(),
});

export const gradeSubmissionSchema = z.object({
  grade: z.number().nonnegative(),
  feedback: z.string().optional().nullable(),
});

export type AssignmentAttachment = z.infer<typeof assignmentAttachmentSchema>;
export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type UpdateAssignmentInput = z.infer<typeof updateAssignmentSchema>;
export type Assignment = z.infer<typeof assignmentSchema>;
export type AssignmentSubmission = z.infer<typeof assignmentSubmissionSchema>;
export type AssignmentListResponse = z.infer<
  typeof assignmentListResponseSchema
>;
export type AssignmentSingleResponse = z.infer<
  typeof assignmentSingleResponseSchema
>;
export type AssignmentSubmissionListResponse = z.infer<
  typeof assignmentSubmissionListResponseSchema
>;
export type AssignmentSubmissionSingleResponse = z.infer<
  typeof assignmentSubmissionSingleResponseSchema
>;
export type SubmitAssignmentInput = z.infer<typeof submitAssignmentSchema>;
export type GradeSubmissionInput = z.infer<typeof gradeSubmissionSchema>;
export type GlobalAssignmentItem = z.infer<typeof globalAssignmentItemSchema>;
export type GlobalAssignmentListResponse = z.infer<
  typeof globalAssignmentListResponseSchema
>;
