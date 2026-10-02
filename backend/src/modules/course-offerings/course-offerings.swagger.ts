import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  createCourseOfferingRequestSchema,
  updateCourseOfferingRequestSchema,
  courseOfferingListResponseSchema,
  courseOfferingSingleResponseSchema,
  deleteCourseOfferingResponseSchema,
} from './course-offerings.schema.ts';

export const courseOfferingsRegistry = new OpenAPIRegistry();

const authSecurity = [{ bearerAuth: [] }];

courseOfferingsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings',
  tags: ['Course Offerings'],
  summary: 'List course offerings',
  description:
    'List all course offerings for an academic term with optional search and pagination',
  security: authSecurity,
  request: {
    query: z.object({
      termId: z.uuid().openapi({ description: 'Academic term UUID' }),
      search: z
        .string()
        .optional()
        .openapi({
          description: 'Search term by course name, code, or lecturer',
        }),
      page: z.coerce
        .number()
        .int()
        .min(1)
        .optional()
        .openapi({ description: 'Page number', example: 1 }),
      limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(100)
        .optional()
        .openapi({ description: 'Items per page', example: 50 }),
    }),
  },
  responses: {
    200: {
      description: 'Course offerings retrieved successfully',
      content: {
        'application/json': {
          schema: courseOfferingListResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Academic term not found' },
  },
});

courseOfferingsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{id}',
  tags: ['Course Offerings'],
  summary: 'Get course offering',
  description: 'Get details of a single course offering by ID',
  security: authSecurity,
  request: {
    params: z.object({
      id: z.uuid().openapi({ description: 'Course offering UUID' }),
    }),
  },
  responses: {
    200: {
      description: 'Course offering retrieved successfully',
      content: {
        'application/json': {
          schema: courseOfferingSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Course offering not found' },
  },
});

courseOfferingsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings',
  tags: ['Course Offerings'],
  summary: '[Admin] Create course offering',
  description: 'Assign a course and lecturer to an academic term (admin only)',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: createCourseOfferingRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Course offering created successfully',
      content: {
        'application/json': {
          schema: courseOfferingSingleResponseSchema,
        },
      },
    },
    400: {
      description:
        'Validation failed or assigned user is not a registered lecturer',
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course or academic term not found' },
    409: { description: 'Course is already offered in this academic term' },
  },
});

courseOfferingsRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{id}',
  tags: ['Course Offerings'],
  summary: '[Admin] Update course offering',
  description:
    'Update the assigned lecturer for a course offering (admin only)',
  security: authSecurity,
  request: {
    params: z.object({
      id: z.uuid().openapi({ description: 'Course offering UUID' }),
    }),
    body: {
      content: {
        'application/json': {
          schema: updateCourseOfferingRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Course offering updated successfully',
      content: {
        'application/json': {
          schema: courseOfferingSingleResponseSchema,
        },
      },
    },
    400: {
      description:
        'Validation failed or assigned user is not a registered lecturer',
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course offering not found' },
  },
});

courseOfferingsRegistry.registerPath({
  method: 'delete',
  path: '/api/course-offerings/{id}',
  tags: ['Course Offerings'],
  summary: '[Admin] Delete course offering',
  description: 'Remove a course offering from an academic term (admin only)',
  security: authSecurity,
  request: {
    params: z.object({
      id: z.uuid().openapi({ description: 'Course offering UUID' }),
    }),
  },
  responses: {
    200: {
      description: 'Course offering removed successfully',
      content: {
        'application/json': {
          schema: deleteCourseOfferingResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Course offering not found' },
  },
});
