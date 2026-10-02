import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  createResourceRequestSchema,
  updateResourceRequestSchema,
  resourceListResponseSchema,
  resourceSingleResponseSchema,
  deleteResourceResponseSchema,
  generatePresignedUrlRequestSchema,
  generatePresignedUrlResponseSchema,
} from './course-resources.schema.ts';

export const courseResourcesRegistry = new OpenAPIRegistry();

const authSecurity = [{ bearerAuth: [] }];
const offeringIdParam = z.object({
  offeringId: z.uuid().openapi({ description: 'Course offering UUID' }),
});

courseResourcesRegistry.registerPath({
  method: 'get',
  path: '/api/course-offerings/{offeringId}/resources',
  tags: ['Course Resources'],
  summary: 'List course resources',
  description: 'Retrieve all resources for a specific course offering',
  security: authSecurity,
  request: {
    params: offeringIdParam,
  },
  responses: {
    200: {
      description: 'Resources retrieved successfully',
      content: { 'application/json': { schema: resourceListResponseSchema } },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Course offering not found' },
  },
});

courseResourcesRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/resources/presigned-url',
  tags: ['Course Resources'],
  summary: '[Lecturer] Generate presigned URL',
  description:
    'Generate a presigned URL for direct client-to-R2 file uploads (lecturer/admin only)',
  security: authSecurity,
  request: {
    params: offeringIdParam,
    body: {
      content: {
        'application/json': { schema: generatePresignedUrlRequestSchema },
      },
    },
  },
  responses: {
    200: {
      description: 'Presigned URL generated successfully',
      content: {
        'application/json': { schema: generatePresignedUrlResponseSchema },
      },
    },
    400: { description: 'Missing fileType or fileExt' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Lecturer/Admin access required' },
    404: { description: 'Course offering not found' },
  },
});

courseResourcesRegistry.registerPath({
  method: 'post',
  path: '/api/course-offerings/{offeringId}/resources',
  tags: ['Course Resources'],
  summary: '[Lecturer] Upload course resource metadata',
  description:
    'Save metadata for a resource after it has been uploaded to R2 (lecturer/admin only)',
  security: authSecurity,
  request: {
    params: offeringIdParam,
    body: {
      content: { 'application/json': { schema: createResourceRequestSchema } },
    },
  },
  responses: {
    201: {
      description: 'Resource saved successfully',
      content: { 'application/json': { schema: resourceSingleResponseSchema } },
    },
    400: { description: 'Missing required metadata' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Lecturer/Admin access required' },
    404: { description: 'Course offering not found' },
  },
});

courseResourcesRegistry.registerPath({
  method: 'patch',
  path: '/api/course-offerings/{offeringId}/resources/{id}',
  tags: ['Course Resources'],
  summary: '[Lecturer] Update a course resource',
  description:
    'Update metadata like title or description of a resource (lecturer/admin only)',
  security: authSecurity,
  request: {
    params: z.object({
      offeringId: z.uuid().openapi({ description: 'Course offering UUID' }),
      id: z.uuid().openapi({ description: 'Resource UUID' }),
    }),
    body: {
      content: { 'application/json': { schema: updateResourceRequestSchema } },
    },
  },
  responses: {
    200: {
      description: 'Resource updated successfully',
      content: { 'application/json': { schema: resourceSingleResponseSchema } },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Lecturer/Admin access required' },
    404: { description: 'Resource not found' },
  },
});

courseResourcesRegistry.registerPath({
  method: 'delete',
  path: '/api/course-offerings/{offeringId}/resources/{id}',
  tags: ['Course Resources'],
  summary: '[Lecturer] Delete a course resource',
  description:
    'Delete a resource and its associated file in R2 (lecturer/admin only)',
  security: authSecurity,
  request: {
    params: z.object({
      offeringId: z.uuid().openapi({ description: 'Course offering UUID' }),
      id: z.uuid().openapi({ description: 'Resource UUID' }),
    }),
  },
  responses: {
    200: {
      description: 'Resource deleted successfully',
      content: { 'application/json': { schema: deleteResourceResponseSchema } },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Lecturer/Admin access required' },
    404: { description: 'Resource not found' },
  },
});
