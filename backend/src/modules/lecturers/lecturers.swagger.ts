import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  createLecturerRequestSchema,
  updateLecturerRequestSchema,
  lecturerListResponseSchema,
  lecturerSingleResponseSchema,
  lecturerBulkUploadResultResponseSchema,
  deleteLecturerResponseSchema,
} from './lecturers.schema.ts';

export const lecturersRegistry = new OpenAPIRegistry();

const adminSecurity = [{ bearerAuth: [] }];

lecturersRegistry.registerPath({
  method: 'get',
  path: '/api/lecturers',
  tags: ['Lecturers'],
  description: 'List all lecturers in the institution (admin only)',
  summary: '[Admin] List lecturers',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Lecturers retrieved successfully',
      content: {
        'application/json': {
          schema: lecturerListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});

lecturersRegistry.registerPath({
  method: 'get',
  path: '/api/lecturers/{id}',
  tags: ['Lecturers'],
  description: 'Get a single lecturer by ID (admin only)',
  summary: '[Admin] Get lecturer',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Lecturer retrieved successfully',
      content: {
        'application/json': {
          schema: lecturerSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Lecturer not found' },
  },
});

lecturersRegistry.registerPath({
  method: 'post',
  path: '/api/lecturers',
  tags: ['Lecturers'],
  description: 'Create a single lecturer (admin only)',
  summary: '[Admin] Create lecturer',
  security: adminSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: createLecturerRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Lecturer created successfully',
      content: {
        'application/json': {
          schema: lecturerSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});

lecturersRegistry.registerPath({
  method: 'patch',
  path: '/api/lecturers/{id}',
  tags: ['Lecturers'],
  description:
    'Update a lecturer profile (admin only). When `password` is provided, resets the lecturer password and automatically revokes all active sessions for that lecturer.',
  summary: '[Admin] Update lecturer / Reset password',
  security: adminSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateLecturerRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Lecturer updated successfully',
      content: {
        'application/json': {
          schema: lecturerSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Lecturer not found' },
  },
});

lecturersRegistry.registerPath({
  method: 'delete',
  path: '/api/lecturers/{id}',
  tags: ['Lecturers'],
  description: 'Delete a lecturer (admin only)',
  summary: '[Admin] Delete lecturer',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Lecturer deleted successfully',
      content: {
        'application/json': {
          schema: deleteLecturerResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Lecturer not found' },
  },
});

lecturersRegistry.registerPath({
  method: 'post',
  path: '/api/lecturers/bulk',
  tags: ['Lecturers'],
  description:
    'Bulk upload lecturers from a CSV file. Returns created records, duplicates, and validation errors. Use overrideDuplicates to update existing records.',
  summary: '[Admin] Bulk upload lecturers',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Bulk upload processed',
      content: {
        'application/json': {
          schema: lecturerBulkUploadResultResponseSchema,
        },
      },
    },
    400: { description: 'CSV file missing or validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});
