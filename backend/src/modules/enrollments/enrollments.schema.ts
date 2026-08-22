import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  enrollmentSchema as sharedEnrollmentSchema,
  enrollmentListResponseSchema as sharedEnrollmentListResponseSchema,
  eligibleStudentSchema as sharedEligibleStudentSchema,
  eligibleStudentListResponseSchema as sharedEligibleStudentListResponseSchema,
  enrollSingleStudentSchema as sharedEnrollSingleStudentSchema,
  enrollBulkStudentsSchema as sharedEnrollBulkStudentsSchema,
  enrollSingleResponseSchema as sharedEnrollSingleResponseSchema,
  enrollBulkResponseSchema as sharedEnrollBulkResponseSchema,
  unenrollResponseSchema as sharedUnenrollResponseSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const enrollmentResponseSchema = z
  .object(sharedEnrollmentSchema.shape)
  .openapi('Enrollment');

export const enrollmentListResponseSchema = z
  .object(sharedEnrollmentListResponseSchema.shape)
  .openapi('EnrollmentListResponse');

export const eligibleStudentResponseSchema = z
  .object(sharedEligibleStudentSchema.shape)
  .openapi('EligibleStudent');

export const eligibleStudentListResponseSchema = z
  .object(sharedEligibleStudentListResponseSchema.shape)
  .openapi('EligibleStudentListResponse');

export const enrollSingleStudentRequestSchema = z
  .object(sharedEnrollSingleStudentSchema.shape)
  .openapi('EnrollSingleStudentRequest', {
    description: 'Payload for enrolling a single student into a course offering',
  });

export const enrollBulkStudentsRequestSchema = z
  .object(sharedEnrollBulkStudentsSchema.shape)
  .openapi('EnrollBulkStudentsRequest', {
    description: 'Payload for bulk-enrolling multiple students into a course offering',
  });

export const enrollSingleResponseSchema = z
  .object(sharedEnrollSingleResponseSchema.shape)
  .openapi('EnrollSingleResponse');

export const enrollBulkResponseSchema = z
  .object(sharedEnrollBulkResponseSchema.shape)
  .openapi('EnrollBulkResponse');

export const unenrollResponseSchema = z
  .object(sharedUnenrollResponseSchema.shape)
  .openapi('UnenrollResponse');
