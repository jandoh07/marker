import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  createResourceSchema as sharedCreateResourceSchema,
  updateResourceSchema as sharedUpdateResourceSchema,
  courseResourceSchema as sharedCourseResourceSchema,
  resourceListResponseSchema as sharedResourceListResponseSchema,
  resourceSingleResponseSchema as sharedResourceSingleResponseSchema,
  deleteResourceResponseSchema as sharedDeleteResourceResponseSchema,
  generatePresignedUrlRequestSchema as sharedGeneratePresignedUrlRequestSchema,
  generatePresignedUrlResponseSchema as sharedGeneratePresignedUrlResponseSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);



export const createResourceRequestSchema = z
  .object(sharedCreateResourceSchema.shape)
  .openapi('CreateResourceRequest', {
    description: 'Metadata for uploading a new resource (sent alongside the file)',
  });

export const updateResourceRequestSchema = z
  .object(sharedUpdateResourceSchema.shape)
  .openapi('UpdateResourceRequest', {
    description: 'Payload for updating resource metadata (title, folder, etc.)',
  });

export const courseResourceSchema = z
  .object(sharedCourseResourceSchema.shape)
  .openapi('CourseResource');



export const resourceListResponseSchema = z
  .object(sharedResourceListResponseSchema.shape)
  .openapi('ResourceListResponse');

export const resourceSingleResponseSchema = z
  .object(sharedResourceSingleResponseSchema.shape)
  .openapi('ResourceSingleResponse');



export const deleteResourceResponseSchema = z
  .object(sharedDeleteResourceResponseSchema.shape)
  .openapi('DeleteResourceResponse');

export const generatePresignedUrlRequestSchema = z
  .object(sharedGeneratePresignedUrlRequestSchema.shape)
  .openapi('GeneratePresignedUrlRequest', {
    description: 'Payload for generating a presigned URL',
  });

export const generatePresignedUrlResponseSchema = z
  .object(sharedGeneratePresignedUrlResponseSchema.shape)
  .openapi('GeneratePresignedUrlResponse', {
    description: 'Response containing the presigned URL and fields',
  });
