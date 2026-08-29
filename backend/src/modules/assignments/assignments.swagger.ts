import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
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
} from '@marker/shared';

export const assignmentsRegistry = new OpenAPIRegistry();

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments',
  tags: ['Assignments'],
  summary: 'Create an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/assignments',
  tags: ['Assignments'],
  summary: 'List assignments for a course offering',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}',
  tags: ['Assignments'],
  summary: 'Get a specific assignment',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      assignmentId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}',
  tags: ['Assignments'],
  summary: 'Update an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      assignmentId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'delete',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}',
  tags: ['Assignments'],
  summary: 'Delete an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      assignmentId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
  },
  responses: {
    200: {
      description: 'Assignment deleted successfully',
    },
  },
});

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments/presigned-url',
  tags: ['Assignments'],
  summary: 'Generate presigned URL for assignment attachments (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions',
  tags: ['Assignments'],
  summary: 'List submissions for an assignment (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      assignmentId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions',
  tags: ['Assignments'],
  summary: 'Submit an assignment (Student)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      assignmentId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions/presigned-url',
  tags: ['Assignments'],
  summary: 'Generate presigned URL for submission attachments (Student)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      assignmentId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});

assignmentsRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{offeringId}/assignments/{assignmentId}/submissions/{submissionId}/grade',
  tags: ['Assignments'],
  summary: 'Grade a submission (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: {
      offeringId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      assignmentId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
      submissionId: {
        schema: { type: 'string', format: 'uuid' },
        in: 'path',
        required: true,
      },
    } as any,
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
  },
});
