import { Router } from 'express';
import { requireLecturer } from '../../middleware/require-lecturer.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import {
  createAssignmentController,
  listAssignmentsController,
  getAssignmentController,
  updateAssignmentController,
  deleteAssignmentController,
  listSubmissionsController,
  submitAssignmentController,
  gradeSubmissionController,
  generatePresignedUrlController,
  listGlobalAssignmentsController,
} from './assignments.controller.ts';

export const assignmentsRouter = Router({ mergeParams: true });

assignmentsRouter.use(requireAuth);

assignmentsRouter.post('/', requireLecturer, createAssignmentController);
assignmentsRouter.get('/', listAssignmentsController);
assignmentsRouter.get('/:assignmentId', getAssignmentController);
assignmentsRouter.patch(
  '/:assignmentId',
  requireLecturer,
  updateAssignmentController,
);
assignmentsRouter.delete(
  '/:assignmentId',
  requireLecturer,
  deleteAssignmentController,
);

assignmentsRouter.post(
  '/presigned-url',
  requireLecturer,
  generatePresignedUrlController,
);

assignmentsRouter.get(
  '/:assignmentId/submissions',
  requireLecturer,
  listSubmissionsController,
);

assignmentsRouter.post(
  '/:assignmentId/submissions',
  submitAssignmentController,
);

assignmentsRouter.post(
  '/:assignmentId/submissions/presigned-url',
  generatePresignedUrlController,
);

assignmentsRouter.patch(
  '/:assignmentId/submissions/:submissionId/grade',
  requireLecturer,
  gradeSubmissionController,
);

export const globalAssignmentsRouter = Router();
globalAssignmentsRouter.use(resolveTenant, requireAuth);
globalAssignmentsRouter.get('/', listGlobalAssignmentsController);
