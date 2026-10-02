import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';
import { requireOffering } from '../../middleware/require-offering.ts';
import {
  listEnrollmentsController,
  listEligibleStudentsController,
  enrollStudentController,
  enrollBulkController,
  unenrollStudentController,
} from './enrollments.controller.ts';

export const enrollmentsRouter = Router({ mergeParams: true });

enrollmentsRouter.use(requireAuth);
enrollmentsRouter.use(requireOffering);

enrollmentsRouter.get('/', listEnrollmentsController);
enrollmentsRouter.get('/eligible', requireAdmin, listEligibleStudentsController);
enrollmentsRouter.post('/', requireAdmin, enrollStudentController);
enrollmentsRouter.post('/bulk', requireAdmin, enrollBulkController);
enrollmentsRouter.delete('/:id', requireAdmin, unenrollStudentController);
