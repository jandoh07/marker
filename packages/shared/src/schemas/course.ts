import { z } from "zod";

export const createCourseSchema = z.object({
  name: z
    .string({ message: "Course name is required." })
    .min(2, "Course name must be at least 2 characters."),
  code: z
    .string({ message: "Course code is required." })
    .min(1, "Course code cannot be empty."),
  description: z.string().optional().nullable(),
});

export const updateCourseSchema = createCourseSchema.partial();

export const courseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  code: z.string(),
  description: z.string().nullable(),
  institutionId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const courseBulkUploadResultSchema = z.object({
  created: z.array(courseSchema),
  duplicates: z.array(
    z.object({
      row: z.number(),
      data: z.object({
        name: z.string(),
        code: z.string(),
        description: z.string().nullable().optional(),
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

export const courseListResponseSchema = z.object({
  data: z.array(courseSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const courseSingleResponseSchema = z.object({
  message: z.string(),
  data: courseSchema,
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type Course = z.infer<typeof courseSchema>;
export type CourseListResponse = z.infer<typeof courseListResponseSchema>;
export type CourseSingleResponse = z.infer<typeof courseSingleResponseSchema>;
export type CourseBulkUploadResult = z.infer<
  typeof courseBulkUploadResultSchema
>;
