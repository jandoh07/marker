import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  enrollmentListResponseSchema,
  eligibleStudentListResponseSchema,
  enrollSingleStudentRequestSchema,
  enrollBulkStudentsRequestSchema,
  enrollSingleResponseSchema,
  enrollBulkResponseSchema,
  unenrollResponseSchema,
} from './enrollments.schema.ts';

export const enrollmentsRegistry = new OpenAPIRegistry();

const authSecurity = [{ bearerAuth: [] }];
const offeringIdParam = z.object({
  offeringId: z.uuid().openapi({ description: 'Course offering UUID' }),
});

enrollmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/enrollments',
  tags: ['Enrollments'],
  summary: 'List enrolled students',
  description: 'List all students enrolled in a course offering with optional search and pagination',
  security: authSecurity,
  request: {
    params: offeringIdParam,
    query: z.object({
      search: z
        .string()
        .optional()
        .openapi({ description: 'Search by name, email, or school ID' }),
      page: z.coerce.number().int().min(1).optional().openapi({ description: 'Page number', example: 1 }),
      limit: z.coerce.number().int().min(1).max(100).optional().openapi({ description: 'Items per page', example: 50 }),
    }),
  },
  responses: {
    200: {
      description: 'Enrolled students retrieved successfully',
      content: { 'application/json': { schema: enrollmentListResponseSchema } },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Course offering not found' },
  },
});

enrollmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/enrollments/eligible',
  tags: ['Enrollments'],
  summary: '[Admin] List eligible students to enroll',
  description:
    'List all students in the institution who are not yet enrolled in this course offering (admin only)',
  security: authSecurity,
  request: {
    params: offeringIdParam,
    query: z.object({
      search: z
        .string()
        .optional()
        .openapi({ description: 'Search by name, email, or school ID' }),
      page: z.coerce.number().int().min(1).optional().openapi({ description: 'Page number', example: 1 }),
      limit: z.coerce.number().int().min(1).max(100).optional().openapi({ description: 'Items per page', example: 50 }),
    }),
  },
  responses: {
    200: {
      description: 'Eligible students retrieved successfully',
      content: { 'application/json': { schema: eligibleStudentListResponseSchema } },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course offering not found' },
  },
});

enrollmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/enrollments',
  tags: ['Enrollments'],
  summary: '[Admin] Enroll a student',
  description: 'Enroll a single student into a course offering (admin only)',
  security: authSecurity,
  request: {
    params: offeringIdParam,
    body: {
      content: { 'application/json': { schema: enrollSingleStudentRequestSchema } },
    },
  },
  responses: {
    201: {
      description: 'Student enrolled successfully',
      content: { 'application/json': { schema: enrollSingleResponseSchema } },
    },
    400: { description: 'Validation failed or user is not a student in this institution' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course offering not found' },
    409: { description: 'Student is already enrolled in this course offering' },
  },
});

enrollmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/enrollments/bulk',
  tags: ['Enrollments'],
  summary: '[Admin] Bulk enroll students',
  description: 'Enroll multiple students at once. Already-enrolled students are skipped without error (admin only)',
  security: authSecurity,
  request: {
    params: offeringIdParam,
    body: {
      content: { 'application/json': { schema: enrollBulkStudentsRequestSchema } },
    },
  },
  responses: {
    200: {
      description: 'Bulk enrollment completed',
      content: { 'application/json': { schema: enrollBulkResponseSchema } },
    },
    400: { description: 'Validation failed or one or more IDs are not valid students' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course offering not found' },
  },
});

enrollmentsRegistry.registerPath({
  method: 'delete',
  path: '/api/course-offerings/{offeringId}/enrollments/{id}',
  tags: ['Enrollments'],
  summary: '[Admin] Unenroll a student',
  description: 'Remove a student from a course offering (admin only)',
  security: authSecurity,
  request: {
    params: z.object({
      offeringId: z.uuid().openapi({ description: 'Course offering UUID' }),
      id: z.uuid().openapi({ description: 'Enrollment UUID' }),
    }),
  },
  responses: {
    200: {
      description: 'Student unenrolled successfully',
      content: { 'application/json': { schema: unenrollResponseSchema } },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Enrollment not found' },
  },
});
