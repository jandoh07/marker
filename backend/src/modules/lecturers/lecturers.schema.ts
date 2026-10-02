import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  createLecturerSchema as sharedCreateLecturerSchema,
  updateLecturerSchema as sharedUpdateLecturerSchema,
  lecturerSchema as sharedLecturerSchema,
  lecturerListResponseSchema as sharedLecturerListResponseSchema,
  lecturerSingleResponseSchema as sharedLecturerSingleResponseSchema,
} from '@marker/shared';
import {
  bulkUploadOptionsSchema as sharedBulkUploadOptionsSchema,
  bulkUploadResultSchema as sharedBulkUploadResultSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const createLecturerRequestSchema = z
  .object({
    ...sharedCreateLecturerSchema.shape,
    password: z.string().min(8).optional(),
  })
  .openapi('CreateLecturerRequest', {
    description: 'Payload for creating a single lecturer',
    example: {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@school.edu',
      schoolId: '260001',
      password: 'ChangeMe123!',
    },
  });

export const updateLecturerRequestSchema = z
  .object(sharedUpdateLecturerSchema.shape)
  .openapi('UpdateLecturerRequest', {
    description:
      'Payload for updating a lecturer. When password is provided, it resets the lecturer password and automatically revokes all active sessions.',
    example: {
      firstName: 'Jane',
      lastName: 'Doe',
      password: 'NewLecturerPassword123!',
    },
  });

export const lecturerResponseSchema = z
  .object(sharedLecturerSchema.shape)
  .openapi('Lecturer', {
    example: {
      id: 'b4c7b9ef-7f3b-5e8g-c9f9-4b5f2c4b0d3b',
      email: 'jane.smith@school.edu',
      schoolId: '260001',
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'LECTURER' as const,
      institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      createdAt: '2026-08-09T12:00:00.000Z',
      updatedAt: '2026-08-09T12:00:00.000Z',
    },
  });

export const lecturerListResponseSchema = z
  .object(sharedLecturerListResponseSchema.shape)
  .openapi('LecturerListResponse');

export const lecturerSingleResponseSchema = z
  .object(sharedLecturerSingleResponseSchema.shape)
  .openapi('LecturerSingleResponse');

export const lecturerBulkUploadOptionsRequestSchema = z
  .object(sharedBulkUploadOptionsSchema.shape)
  .openapi('LecturerBulkUploadOptions', {
    description: 'Options for CSV bulk upload of lecturers',
    example: {
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Welcome@{schoolId}',
      overrideDuplicates: false,
    },
  });

export const lecturerBulkUploadResultResponseSchema = z
  .object({
    message: z.string(),
    data: z.object(sharedBulkUploadResultSchema.shape),
  })
  .openapi('LecturerBulkUploadResultResponse');

export const deleteLecturerResponseSchema = z
  .object({
    message: z.literal('Lecturer deleted successfully'),
  })
  .openapi('DeleteLecturerResponse');
