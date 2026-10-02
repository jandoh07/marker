import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  createAssignmentSchema,
  updateAssignmentSchema,
  assignmentSingleResponseSchema,
  assignmentListResponseSchema,
  submitAssignmentSchema,
  gradeSubmissionSchema,
  assignmentSubmissionListResponseSchema,
  assignmentSubmissionSingleResponseSchema,
  generatePresignedUrlRequestSchema,
  generatePresignedUrlResponseSchema,
  globalAssignmentListResponseSchema,
} from '@marker/shared';

export const assignmentsRegistry = new OpenAPIRegistry();

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments',
  tags: ['Assignments'],
  summary: 'Create an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: createAssignmentSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Assignment created successfully',
      content: {
        'application/json': {
          schema: assignmentSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Course offering not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/assignments',
  tags: ['Assignments'],
  summary: 'List assignments for a course offering',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
    }),
  },
  responses: {
    200: {
      description: 'List of assignments',
      content: {
        'application/json': {
          schema: assignmentListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Course offering not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}',
  tags: ['Assignments'],
  summary: 'Get a specific assignment',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      assignmentId: z.uuid(),
    }),
  },
  responses: {
    200: {
      description: 'Assignment details',
      content: {
        'application/json': {
          schema: assignmentSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Assignment not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}',
  tags: ['Assignments'],
  summary: 'Update an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      assignmentId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: updateAssignmentSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Assignment updated successfully',
      content: {
        'application/json': {
          schema: assignmentSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Assignment not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'delete',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}',
  tags: ['Assignments'],
  summary: 'Delete an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      assignmentId: z.uuid(),
    }),
  },
  responses: {
    200: { description: 'Assignment deleted successfully' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Assignment not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments/presigned-url',
  tags: ['Assignments'],
  summary: 'Generate presigned URL for assignment attachments (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: generatePresignedUrlRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Presigned URL generated',
      content: {
        'application/json': {
          schema: generatePresignedUrlResponseSchema,
        },
      },
    },
    400: { description: 'Missing fileType or fileExt' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Course offering not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions',
  tags: ['Assignments'],
  summary: 'List submissions for an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      assignmentId: z.uuid(),
    }),
  },
  responses: {
    200: {
      description: 'List of submissions',
      content: {
        'application/json': {
          schema: assignmentSubmissionListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Assignment not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions',
  tags: ['Assignments'],
  summary: 'Submit an assignment (Student)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      assignmentId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: submitAssignmentSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Assignment submitted successfully',
      content: {
        'application/json': {
          schema: assignmentSubmissionSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed or assignment is past due' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Student role required' },
    404: { description: 'Assignment not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions/presigned-url',
  tags: ['Assignments'],
  summary: 'Generate presigned URL for submission attachments (Student)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      assignmentId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: generatePresignedUrlRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Presigned URL generated',
      content: {
        'application/json': {
          schema: generatePresignedUrlResponseSchema,
        },
      },
    },
    400: { description: 'Missing fileType or fileExt' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Student role required' },
    404: { description: 'Assignment not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions/{submissionId}/grade',
  tags: ['Assignments'],
  summary: 'Grade a submission (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      assignmentId: z.uuid(),
      submissionId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: gradeSubmissionSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Submission graded successfully',
      content: {
        'application/json': {
          schema: assignmentSubmissionSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Submission not found' },
  },
});

assignmentsRegistry.registerPath({
  method: 'get',
  path: '/api/assignments',
  tags: ['Assignments'],
  summary: 'List assignments across enrolled/taught courses (Paginated)',
  description:
    'Returns a paginated list of assignments for the authenticated user across all enrolled (student) or taught (lecturer) course offerings, with optional filtering by course offering and upcoming/past status.',
  security: [{ bearerAuth: [] }],
  request: {
    query: z.object({
      page: z.string().optional().describe('Page number (default 1)'),
      limit: z.string().optional().describe('Items per page (default 10)'),
      courseOfferingId: z
        .string()
        .uuid()
        .optional()
        .describe('Filter by specific course offering ID'),
      status: z
        .enum(['upcoming', 'past'])
        .optional()
        .describe('Filter by upcoming or past assignments'),
    }),
  },
  responses: {
    200: {
      description: 'Paginated list of assignments',
      content: {
        'application/json': {
          schema: globalAssignmentListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
  },
});

