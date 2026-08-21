import { z } from "zod";

export const createCourseOfferingSchema = z.object({
  courseId: z.uuid({ message: "Valid courseId is required." }),
  termId: z.uuid({ message: "Valid termId is required." }),
  lecturerId: z.uuid({ message: "Valid lecturerId is required." }),
});

export const updateCourseOfferingSchema = z.object({
  lecturerId: z.uuid({ message: "Valid lecturerId is required." }),
});

export const courseOfferingLecturerSchema = z.object({
  id: z.uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().nullable(),
  schoolId: z.string().nullable().optional(),
});

export const courseOfferingCourseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  code: z.string(),
  description: z.string().nullable().optional(),
});

export const courseOfferingTermSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  startDate: z.iso.datetime(),
  endDate: z.iso.datetime(),
});

export const courseOfferingSchema = z.object({
  id: z.uuid(),
  courseId: z.uuid(),
  termId: z.uuid(),
  lecturerId: z.uuid(),
  course: courseOfferingCourseSchema,
  term: courseOfferingTermSchema.optional(),
  lecturer: courseOfferingLecturerSchema.nullable().optional(),
  enrollmentsCount: z.number().default(0),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime().optional(),
});

export const courseOfferingListResponseSchema = z.object({
  data: z.array(courseOfferingSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const courseOfferingSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: courseOfferingSchema,
});

export const deleteCourseOfferingResponseSchema = z.object({
  message: z.literal("Course offering removed successfully"),
});

export type CreateCourseOfferingInput = z.infer<
  typeof createCourseOfferingSchema
>;
export type UpdateCourseOfferingInput = z.infer<
  typeof updateCourseOfferingSchema
>;
export type CourseOffering = z.infer<typeof courseOfferingSchema>;
export type CourseOfferingListResponse = z.infer<
  typeof courseOfferingListResponseSchema
>;
export type CourseOfferingSingleResponse = z.infer<
  typeof courseOfferingSingleResponseSchema
>;
export type DeleteCourseOfferingResponse = z.infer<
  typeof deleteCourseOfferingResponseSchema
>;
