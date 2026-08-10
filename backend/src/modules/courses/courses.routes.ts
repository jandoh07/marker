import { Router } from 'express';
import multer from 'multer';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';
import {
  listCoursesController,
  getCourseController,
  createCourseController,
  updateCourseController,
  deleteCourseController,
  bulkUploadCoursesController,
} from './courses.controller.ts';

const upload = multer({ storage: multer.memoryStorage() });

export const coursesRouter = Router();

coursesRouter.use(resolveTenant, requireAuth);

coursesRouter.get('/', listCoursesController);
coursesRouter.get('/:id', getCourseController);

coursesRouter.post('/', requireAdmin, createCourseController);
coursesRouter.patch('/:id', requireAdmin, updateCourseController);
coursesRouter.delete('/:id', requireAdmin, deleteCourseController);
coursesRouter.post(
  '/bulk',
  requireAdmin,
  upload.single('file'),
  bulkUploadCoursesController,
);
