import { z } from "zod";

export const enrollmentUserSchema = z.object({
  id: z.uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().nullable(),
  schoolId: z.string().nullable(),
});

export const enrollmentSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  courseOfferingId: z.uuid(),
  user: enrollmentUserSchema,
  enrolledAt: z.iso.datetime(),
});

export const enrollmentListResponseSchema = z.object({
  data: z.array(enrollmentSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const eligibleStudentSchema = z.object({
  id: z.uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().nullable(),
  schoolId: z.string().nullable(),
});

export const eligibleStudentListResponseSchema = z.object({
  data: z.array(eligibleStudentSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const enrollSingleStudentSchema = z.object({
  studentId: z.uuid({ message: "Valid studentId is required." }),
});

export const enrollBulkStudentsSchema = z.object({
  studentIds: z
    .array(z.uuid({ message: "Each studentId must be a valid UUID." }))
    .min(1, "At least one studentId is required."),
});

export const enrollSingleResponseSchema = z.object({
  message: z.string(),
  data: enrollmentSchema,
});

export const enrollBulkResponseSchema = z.object({
  message: z.string(),
  enrolled: z.number(),
  skipped: z.number(),
});

export const unenrollResponseSchema = z.object({
  message: z.literal("Student unenrolled successfully"),
});

export type EnrollmentUser = z.infer<typeof enrollmentUserSchema>;
export type Enrollment = z.infer<typeof enrollmentSchema>;
export type EnrollmentListResponse = z.infer<
  typeof enrollmentListResponseSchema
>;
export type EligibleStudent = z.infer<typeof eligibleStudentSchema>;
export type EligibleStudentListResponse = z.infer<
  typeof eligibleStudentListResponseSchema
>;
export type EnrollSingleStudentInput = z.infer<
  typeof enrollSingleStudentSchema
>;
export type EnrollBulkStudentsInput = z.infer<typeof enrollBulkStudentsSchema>;
export type EnrollSingleResponse = z.infer<typeof enrollSingleResponseSchema>;
export type EnrollBulkResponse = z.infer<typeof enrollBulkResponseSchema>;
export type UnenrollResponse = z.infer<typeof unenrollResponseSchema>;
