import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  createCourseSchema as sharedCreateCourseSchema,
  updateCourseSchema as sharedUpdateCourseSchema,
  courseSchema as sharedCourseSchema,
  courseBulkUploadResultSchema as sharedCourseBulkUploadResultSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const createCourseRequestSchema = z
  .object(sharedCreateCourseSchema.shape)
  .openapi('CreateCourseRequest', {
    description: 'Payload for creating a single course',
    example: {
      name: 'Introduction to Computer Science',
      code: 'CS101',
      description: 'An introductory course covering the fundamentals of CS.',
    },
  });

export const updateCourseRequestSchema = z
  .object(sharedUpdateCourseSchema.shape)
  .openapi('UpdateCourseRequest', {
    description: 'Payload for updating a course',
    example: {
      name: 'Intro to CS',
      description: 'Updated description.',
    },
  });

export const courseResponseSchema = z
  .object(sharedCourseSchema.shape)
  .openapi('Course', {
    example: {
      id: 'c5d8c0ff-8e4c-6f9h-d0g0-5c6g3d5c1e4c',
      name: 'Introduction to Computer Science',
      code: 'CS101',
      description: 'An introductory course covering the fundamentals of CS.',
      institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      createdAt: '2026-08-09T12:00:00.000Z',
      updatedAt: '2026-08-09T12:00:00.000Z',
    },
  });

export const courseListResponseSchema = z
  .object({
    message: z.string(),
    data: z.array(courseResponseSchema),
    pagination: z.object({
      page: z.number(),
      limit: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  })
  .openapi('CourseListResponse');

export const courseSingleResponseSchema = z
  .object({
    message: z.string(),
    data: courseResponseSchema,
  })
  .openapi('CourseSingleResponse');

export const courseBulkUploadResultResponseSchema = z
  .object({
    message: z.string(),
    data: z.object(sharedCourseBulkUploadResultSchema.shape),
  })
  .openapi('CourseBulkUploadResultResponse');

export const deleteCourseResponseSchema = z
  .object({
    message: z.literal('Course deleted successfully'),
  })
  .openapi('DeleteCourseResponse');
