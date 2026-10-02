import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  createAcademicTermRequestSchema,
  updateAcademicTermRequestSchema,
  academicTermListResponseSchema,
  academicTermSingleResponseSchema,
  deleteAcademicTermResponseSchema,
} from './academic-terms.schema.ts';

export const academicTermsRegistry = new OpenAPIRegistry();

const authSecurity = [{ bearerAuth: [] }];

academicTermsRegistry.registerPath({
  method: 'get',
  path: '/api/academic-terms',
  tags: ['Academic Terms'],
  description: 'List all academic terms for the institution',
  summary: 'List academic terms',
  security: authSecurity,
  responses: {
    200: {
      description: 'Academic terms retrieved successfully',
      content: {
        'application/json': {
          schema: academicTermListResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
  },
});

academicTermsRegistry.registerPath({
  method: 'get',
  path: '/api/academic-terms/current',
  tags: ['Academic Terms'],
  description: 'Get the current active academic term for the institution',
  summary: 'Get current academic term',
  security: authSecurity,
  responses: {
    200: {
      description: 'Current academic term retrieved successfully',
      content: {
        'application/json': {
          schema: academicTermSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'No active academic term found' },
  },
});

academicTermsRegistry.registerPath({
  method: 'get',
  path: '/api/academic-terms/{id}',
  tags: ['Academic Terms'],
  description: 'Get a single academic term by ID',
  summary: 'Get academic term',
  security: authSecurity,
  responses: {
    200: {
      description: 'Academic term retrieved successfully',
      content: {
        'application/json': {
          schema: academicTermSingleResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Academic term not found' },
  },
});

academicTermsRegistry.registerPath({
  method: 'post',
  path: '/api/academic-terms',
  tags: ['Academic Terms'],
  description: 'Create a new academic term (admin only)',
  summary: '[Admin] Create academic term',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: createAcademicTermRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Academic term created successfully',
      content: {
        'application/json': {
          schema: academicTermSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed or invalid dates' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});

academicTermsRegistry.registerPath({
  method: 'patch',
  path: '/api/academic-terms/{id}',
  tags: ['Academic Terms'],
  description: 'Update an academic term (admin only)',
  summary: '[Admin] Update academic term',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateAcademicTermRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Academic term updated successfully',
      content: {
        'application/json': {
          schema: academicTermSingleResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed or invalid dates' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Academic term not found' },
  },
});

academicTermsRegistry.registerPath({
  method: 'delete',
  path: '/api/academic-terms/{id}',
  tags: ['Academic Terms'],
  description: 'Delete an academic term (admin only)',
  summary: '[Admin] Delete academic term',
  security: authSecurity,
  responses: {
    200: {
      description: 'Academic term deleted successfully',
      content: {
        'application/json': {
          schema: deleteAcademicTermResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Academic term not found' },
  },
});
