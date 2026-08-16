import { z } from "zod";

export const createUserSchema = z.object({
  firstName: z
    .string({ message: "First name is required." })
    .min(1, "First name cannot be empty."),
  lastName: z
    .string({ message: "Last name is required." })
    .min(1, "Last name cannot be empty."),
  email: z.email("Invalid email address."),
  schoolId: z.string().optional().nullable(),
  password: z.string().optional().nullable(),
});

export const updateUserSchema = createUserSchema.partial();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const userResponseSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  schoolId: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(["STUDENT", "LECTURER"]),
  institutionId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type UserResponse = z.infer<typeof userResponseSchema>;

export const paginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export type Pagination = z.infer<typeof paginationSchema>;

export const resetPasswordSchema = z.object({
  password: z
    .string({ message: "Password is required." })
    .min(8, "Password must be at least 8 characters."),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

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

export type BulkUploadOptions = z.infer<typeof bulkUploadOptionsSchema>;

export const bulkUploadResultSchema = z.object({
  created: z.array(userResponseSchema),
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

export type BulkUploadResult = z.infer<typeof bulkUploadResultSchema>;
