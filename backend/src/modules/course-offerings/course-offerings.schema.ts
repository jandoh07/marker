import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  createCourseOfferingSchema as sharedCreateCourseOfferingSchema,
  updateCourseOfferingSchema as sharedUpdateCourseOfferingSchema,
  courseOfferingSchema as sharedCourseOfferingSchema,
  courseOfferingListResponseSchema as sharedCourseOfferingListResponseSchema,
  courseOfferingSingleResponseSchema as sharedCourseOfferingSingleResponseSchema,
  deleteCourseOfferingResponseSchema as sharedDeleteCourseOfferingResponseSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const createCourseOfferingRequestSchema = z
  .object(sharedCreateCourseOfferingSchema.shape)
  .openapi('CreateCourseOfferingRequest', {
    description: 'Payload for assigning a course and lecturer to an academic term',
  });

export const updateCourseOfferingRequestSchema = z
  .object(sharedUpdateCourseOfferingSchema.shape)
  .openapi('UpdateCourseOfferingRequest', {
    description: 'Payload for reassigning a lecturer to a course offering',
  });

export const courseOfferingResponseSchema = z
  .object(sharedCourseOfferingSchema.shape)
  .openapi('CourseOffering');

export const courseOfferingListResponseSchema = z
  .object(sharedCourseOfferingListResponseSchema.shape)
  .openapi('CourseOfferingListResponse');

export const courseOfferingSingleResponseSchema = z
  .object(sharedCourseOfferingSingleResponseSchema.shape)
  .openapi('CourseOfferingSingleResponse');

export const deleteCourseOfferingResponseSchema = z
  .object(sharedDeleteCourseOfferingResponseSchema.shape)
  .openapi('DeleteCourseOfferingResponse');
