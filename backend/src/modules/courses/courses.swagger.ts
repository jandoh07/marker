import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  createCourseRequestSchema,
  updateCourseRequestSchema,
  courseListResponseSchema,
  courseSingleResponseSchema,
  courseBulkUploadResultResponseSchema,
  deleteCourseResponseSchema,
} from './courses.schema.ts';

export const coursesRegistry = new OpenAPIRegistry();

const adminSecurity = [{ bearerAuth: [] }];

coursesRegistry.registerPath({
  method: 'get',
  path: '/api/courses',
  tags: ['Courses'],
  description: 'List all courses in the master catalog (admin only)',
  summary: '[Admin] List courses',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Courses retrieved successfully',
      content: {
        'application/json': {
          schema: courseListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});

coursesRegistry.registerPath({
  method: 'get',
  path: '/api/courses/{id}',
  tags: ['Courses'],
  description: 'Get a single course from the master catalog by ID (admin only)',
  summary: '[Admin] Get course',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Course retrieved successfully',
      content: {
        'application/json': {
          schema: courseSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course not found' },
  },
});

coursesRegistry.registerPath({
  method: 'post',
  path: '/api/courses',
  tags: ['Courses'],
  description: 'Create a single course (admin only)',
  summary: '[Admin] Create course',
  security: adminSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: createCourseRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Course created successfully',
      content: {
        'application/json': {
          schema: courseSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});

coursesRegistry.registerPath({
  method: 'patch',
  path: '/api/courses/{id}',
  tags: ['Courses'],
  description: 'Update a course (admin only)',
  summary: '[Admin] Update course',
  security: adminSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateCourseRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Course updated successfully',
      content: {
        'application/json': {
          schema: courseSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course not found' },
  },
});

coursesRegistry.registerPath({
  method: 'delete',
  path: '/api/courses/{id}',
  tags: ['Courses'],
  description: 'Delete a course (admin only)',
  summary: '[Admin] Delete course',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Course deleted successfully',
      content: {
        'application/json': {
          schema: deleteCourseResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course not found' },
  },
});

coursesRegistry.registerPath({
  method: 'post',
  path: '/api/courses/bulk',
  tags: ['Courses'],
  description:
    'Bulk upload courses from a CSV file. Returns created records, duplicates (by course code), and validation errors.',
  summary: '[Admin] Bulk upload courses',
  security: adminSecurity,
  responses: {
    200: {
      description: 'Bulk upload processed',
      content: {
        'application/json': {
          schema: courseBulkUploadResultResponseSchema,
        },
      },
    },
    400: { description: 'CSV file missing or validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});
