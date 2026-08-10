import { z } from "zod";

export const createStudentSchema = z.object({
  firstName: z
    .string({ message: "First name is required." })
    .min(1, "First name cannot be empty."),
  lastName: z
    .string({ message: "Last name is required." })
    .min(1, "Last name cannot be empty."),
  email: z.email("Invalid email address.").optional().nullable(),
  schoolId: z.string().optional().nullable(),
  password: z.string(),
});

export const updateStudentSchema = createStudentSchema.partial();

export const studentSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  schoolId: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.literal("STUDENT"),
  institutionId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const bulkUploadOptionsSchema = z.object({
  generateSchoolId: z.boolean().default(true),
  schoolIdPattern: z.string().default("{yearPrefix}{seq}"),
  startNumber: z.coerce.number().int().min(1).default(1),
  zeroPad: z.coerce.number().int().min(0).max(10).default(0),
  passwordPattern: z
    .string()
    .min(1, "Password pattern is required.")
    .default("Welcome@{schoolId}"),
  overrideDuplicates: z.boolean().default(false),
});

export const bulkUploadResultSchema = z.object({
  created: z.array(studentSchema),
  duplicates: z.array(
    z.object({
      row: z.number(),
      data: z.object({
        firstName: z.string(),
        lastName: z.string(),
        email: z.string().nullable().optional(),
        schoolId: z.string().nullable().optional(),
      }),
      reason: z.string(),
      existingId: z.string().optional(),
    }),
  ),
  errors: z.array(
    z.object({
      row: z.number(),
      data: z.record(z.string(), z.unknown()),
      messages: z.array(z.string()),
    }),
  ),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type Student = z.infer<typeof studentSchema>;
export type BulkUploadOptions = z.infer<typeof bulkUploadOptionsSchema>;
export type BulkUploadResult = z.infer<typeof bulkUploadResultSchema>;
