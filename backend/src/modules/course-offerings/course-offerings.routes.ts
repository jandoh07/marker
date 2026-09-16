import { Router } from 'express';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';
import {
  listCourseOfferingsController,
  getCourseOfferingController,
  createCourseOfferingController,
  updateCourseOfferingController,
  deleteCourseOfferingController,
} from './course-offerings.controller.ts';
import { enrollmentsRouter } from '../enrollments/enrollments.routes.ts';
import { courseResourcesRouter } from '../course-resources/course-resources.routes.ts';
import { assignmentsRouter } from '../assignments/assignments.routes.ts';
import { quizzesRouter } from '../quizzes/quizzes.routes.ts';

export const courseOfferingsRouter = Router();

courseOfferingsRouter.use(resolveTenant, requireAuth);

courseOfferingsRouter.get('/', listCourseOfferingsController);
courseOfferingsRouter.get('/:id', getCourseOfferingController);

courseOfferingsRouter.post('/', requireAdmin, createCourseOfferingController);
courseOfferingsRouter.patch(
  '/:id',
  requireAdmin,
  updateCourseOfferingController,
);
courseOfferingsRouter.delete(
  '/:id',
  requireAdmin,
  deleteCourseOfferingController,
);

courseOfferingsRouter.use('/:offeringId/enrollments', enrollmentsRouter);
courseOfferingsRouter.use('/:offeringId/resources', courseResourcesRouter);
courseOfferingsRouter.use('/:offeringId/assignments', assignmentsRouter);
courseOfferingsRouter.use('/:offeringId/quizzes', quizzesRouter);
