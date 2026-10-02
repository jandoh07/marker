import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  createStudentRequestSchema,
  updateStudentRequestSchema,
  studentListResponseSchema,
  studentSingleResponseSchema,
  bulkUploadResultResponseSchema,
  deleteResponseSchema,
} from './students.schema.ts';

export const studentsRegistry = new OpenAPIRegistry();

const adminSecurity = [{ bearerAuth: [] }];

studentsRegistry.registerPath({
  method: 'get',
  path: '/api/students',
  tags: ['Students'],
  description: 'List all students in the institution (admin only)',
  summary: '[Admin] List students',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Students retrieved successfully',
      content: {
        'application/json': {
          schema: studentListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});

studentsRegistry.registerPath({
  method: 'get',
  path: '/api/students/{id}',
  tags: ['Students'],
  description: 'Get a single student by ID (admin only)',
  summary: '[Admin] Get student',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Student retrieved successfully',
      content: {
        'application/json': {
          schema: studentSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Student not found' },
  },
});

studentsRegistry.registerPath({
  method: 'post',
  path: '/api/students',
  tags: ['Students'],
  description: 'Create a single student (admin only)',
  summary: '[Admin] Create student',
  security: adminSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: createStudentRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Student created successfully',
      content: {
        'application/json': {
          schema: studentSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});

studentsRegistry.registerPath({
  method: 'patch',
  path: '/api/students/{id}',
  tags: ['Students'],
  description:
    'Update a student profile (admin only). When `password` is provided, resets the student password and automatically revokes all active sessions for that student.',
  summary: '[Admin] Update student / Reset password',
  security: adminSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateStudentRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Student updated successfully',
      content: {
        'application/json': {
          schema: studentSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Student not found' },
  },
});

studentsRegistry.registerPath({
  method: 'delete',
  path: '/api/students/{id}',
  tags: ['Students'],
  description: 'Delete a student (admin only)',
  summary: '[Admin] Delete student',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Student deleted successfully',
      content: {
        'application/json': {
          schema: deleteResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Student not found' },
  },
});

studentsRegistry.registerPath({
  method: 'post',
  path: '/api/students/bulk',
  tags: ['Students'],
  description:
    'Bulk upload students from a CSV file. Returns created records, duplicates, and validation errors. Use overrideDuplicates to update existing records.',
  summary: '[Admin] Bulk upload students',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Bulk upload processed',
      content: {
        'application/json': {
          schema: bulkUploadResultResponseSchema,
        },
      },
    },
    400: { description: 'CSV file missing or validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});
