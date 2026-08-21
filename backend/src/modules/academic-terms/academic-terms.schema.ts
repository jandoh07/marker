import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  createAcademicTermSchema as sharedCreateAcademicTermSchema,
  updateAcademicTermSchema as sharedUpdateAcademicTermSchema,
  academicTermSchema as sharedAcademicTermSchema,
  academicTermListResponseSchema as sharedAcademicTermListResponseSchema,
  academicTermSingleResponseSchema as sharedAcademicTermSingleResponseSchema,
  deleteAcademicTermResponseSchema as sharedDeleteAcademicTermResponseSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const createAcademicTermRequestSchema = z
  .object(sharedCreateAcademicTermSchema.shape)
  .openapi('CreateAcademicTermRequest', {
    description: 'Payload for creating a new academic term',
    example: {
      name: 'Fall 2026',
      startDate: '2026-09-01T00:00:00.000Z',
      endDate: '2026-12-20T00:00:00.000Z',
    },
  });

export const updateAcademicTermRequestSchema = z
  .object(sharedUpdateAcademicTermSchema.shape)
  .openapi('UpdateAcademicTermRequest', {
    description: 'Payload for updating an existing academic term',
    example: {
      name: 'Fall 2026 - Revised',
      endDate: '2026-12-23T00:00:00.000Z',
    },
  });

export const academicTermResponseSchema = z
  .object(sharedAcademicTermSchema.shape)
  .openapi('AcademicTerm', {
    example: {
      id: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
      name: 'Fall 2026',
      startDate: '2026-09-01T00:00:00.000Z',
      endDate: '2026-12-20T00:00:00.000Z',
      institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      createdAt: '2026-08-10T00:00:00.000Z',
      updatedAt: '2026-08-10T00:00:00.000Z',
    },
  });

export const academicTermListResponseSchema = z
  .object(sharedAcademicTermListResponseSchema.shape)
  .openapi('AcademicTermListResponse');

export const academicTermSingleResponseSchema = z
  .object(sharedAcademicTermSingleResponseSchema.shape)
  .openapi('AcademicTermSingleResponse');

export const deleteAcademicTermResponseSchema = z
  .object(sharedDeleteAcademicTermResponseSchema.shape)
  .openapi('DeleteAcademicTermResponse');
