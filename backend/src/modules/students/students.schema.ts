import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  createStudentSchema as sharedCreateStudentSchema,
  updateStudentSchema as sharedUpdateStudentSchema,
  studentSchema as sharedStudentSchema,
  studentListResponseSchema as sharedStudentListResponseSchema,
  studentSingleResponseSchema as sharedStudentSingleResponseSchema,
  bulkUploadOptionsSchema as sharedBulkUploadOptionsSchema,
  bulkUploadResultSchema as sharedBulkUploadResultSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const createStudentRequestSchema = z
  .object({
    ...sharedCreateStudentSchema.shape,
    password: z.string().min(8).optional(),
  })
  .openapi('CreateStudentRequest', {
    description: 'Payload for creating a single student',
    example: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@school.edu',
      schoolId: '260001',
      password: 'ChangeMe123!',
    },
  });

export const updateStudentRequestSchema = z
  .object(sharedUpdateStudentSchema.shape)
  .openapi('UpdateStudentRequest', {
    description:
      'Payload for updating a student. When password is provided, it resets the student password and automatically revokes all active sessions.',
    example: {
      firstName: 'John',
      lastName: 'Smith',
      password: 'NewStudentPassword123!',
    },
  });

export const studentResponseSchema = z
  .object(sharedStudentSchema.shape)
  .openapi('Student', {
    example: {
      id: 'a3b6a8df-6e2a-4d7f-b8e8-3a4e1b3a9c2a',
      email: 'john.doe@school.edu',
      schoolId: '260001',
      firstName: 'John',
      lastName: 'Doe',
      role: 'STUDENT' as const,
      institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      createdAt: '2026-08-09T12:00:00.000Z',
      updatedAt: '2026-08-09T12:00:00.000Z',
    },
  });

export const studentListResponseSchema = z
  .object(sharedStudentListResponseSchema.shape)
  .openapi('StudentListResponse');

export const studentSingleResponseSchema = z
  .object(sharedStudentSingleResponseSchema.shape)
  .openapi('StudentSingleResponse');

export const bulkUploadOptionsRequestSchema = z
  .object(sharedBulkUploadOptionsSchema.shape)
  .openapi('BulkUploadOptions', {
    description: 'Options for CSV bulk upload',
    example: {
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Welcome@{schoolId}',
      overrideDuplicates: false,
    },
  });

export const bulkUploadResultResponseSchema = z
  .object({
    message: z.string(),
    data: z.object(sharedBulkUploadResultSchema.shape),
  })
  .openapi('BulkUploadResultResponse');

export const deleteResponseSchema = z
  .object({
    message: z.literal('Student deleted successfully'),
  })
  .openapi('DeleteStudentResponse');
