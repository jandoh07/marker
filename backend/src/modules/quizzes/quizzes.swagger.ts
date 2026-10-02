import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  createQuizSchema,
  updateQuizSchema,
  saveQuizResponseSchema,
  submitQuizAttemptSchema,
  gradeQuizResponseSchema,
  quizSingleResponseSchema,
  quizListResponseSchema,
  quizAttemptSingleResponseSchema,
  quizAttemptListResponseSchema,
  quizResponseItemSingleResponseSchema,
  globalQuizListResponseSchema,
} from '@marker/shared';

export const quizzesRegistry = new OpenAPIRegistry();

quizzesRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/quizzes',
  tags: ['Quizzes'],
  summary: 'Create a quiz (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: createQuizSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Quiz created successfully',
      content: {
        'application/json': {
          schema: quizSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Course offering not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/quizzes',
  tags: ['Quizzes'],
  summary: 'List quizzes for a course offering',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
    }),
  },
  responses: {
    200: {
      description: 'List of quizzes',
      content: {
        'application/json': {
          schema: quizListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Course offering not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}',
  tags: ['Quizzes'],
  summary: 'Get a specific quiz',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
    }),
    query: z.object({
      includeQuestions: z
        .string()
        .optional()
        .describe('Pass "true" to include questions with options'),
    }),
  },
  responses: {
    200: {
      description: 'Quiz details',
      content: {
        'application/json': {
          schema: quizSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Quiz not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}',
  tags: ['Quizzes'],
  summary: 'Update a quiz (Lecturer)',
  description:
    'Updates quiz metadata only (title, description, durationMins, dueDate). ' +
    'Adding, removing, or reordering questions after creation is not supported by this endpoint.',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: updateQuizSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Quiz updated successfully',
      content: {
        'application/json': {
          schema: quizSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Quiz not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'delete',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}',
  tags: ['Quizzes'],
  summary: 'Delete a quiz (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
    }),
  },
  responses: {
    200: { description: 'Quiz deleted successfully' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Quiz not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}/attempts',
  tags: ['Quizzes'],
  summary: 'Start a quiz attempt (Student)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
    }),
  },
  responses: {
    201: {
      description: 'Quiz attempt started successfully',
      content: {
        'application/json': {
          schema: quizAttemptSingleResponseSchema,
        },
      },
    },
    400: { description: 'Quiz is past due or already attempted' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Student role required' },
    404: { description: 'Quiz not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'put',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}/attempts/{attemptId}/responses/{questionId}',
  tags: ['Quizzes'],
  summary: 'Save a quiz response (Student)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
      attemptId: z.uuid(),
      questionId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: saveQuizResponseSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Response saved',
      content: {
        'application/json': {
          schema: quizResponseItemSingleResponseSchema,
        },
      },
    },
    400: { description: 'Attempt already submitted or quiz is past due' },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Attempt or question not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}/attempts/{attemptId}/submit',
  tags: ['Quizzes'],
  summary: 'Submit a quiz attempt (Student)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
      attemptId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: submitQuizAttemptSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Quiz submitted successfully',
      content: {
        'application/json': {
          schema: quizAttemptSingleResponseSchema,
        },
      },
    },
    400: { description: 'Attempt already submitted' },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Attempt or quiz not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}/attempts',
  tags: ['Quizzes'],
  summary: 'List all attempts for a quiz (Lecturer)',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
    }),
  },
  responses: {
    200: {
      description: 'List of attempts',
      content: {
        'application/json': {
          schema: quizAttemptListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Quiz not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{offeringId}/quizzes/{quizId}/attempts/{attemptId}/questions/{questionId}/grade',
  tags: ['Quizzes'],
  summary: 'Grade or review a question response (Lecturer)',
  description:
    'Allows a lecturer to grade or manually override points awarded and feedback for any question response in an attempt (MCQ, Fill-in, or Theory). If all responses become graded, the attempt status automatically transitions to GRADED.',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      offeringId: z.uuid(),
      quizId: z.uuid(),
      attemptId: z.uuid(),
      questionId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: gradeQuizResponseSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Response graded successfully',
      content: {
        'application/json': {
          schema: quizAttemptSingleResponseSchema,
        },
      },
    },
    400: { description: 'Points awarded exceed question maximum' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Forbidden — Lecturer role required' },
    404: { description: 'Attempt, quiz, or response not found' },
  },
});

quizzesRegistry.registerPath({
  method: 'get',
  path: '/api/quizzes',
  tags: ['Quizzes'],
  summary: 'List quizzes across enrolled/taught courses (Paginated)',
  description:
    'Returns a paginated list of quizzes for the authenticated user across all enrolled (student) or taught (lecturer) course offerings, with optional filtering by course offering and upcoming/past status.',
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
        .describe('Filter by upcoming or past quizzes'),
    }),
  },
  responses: {
    200: {
      description: 'Paginated list of quizzes',
      content: {
        'application/json': {
          schema: globalQuizListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
  },
});


