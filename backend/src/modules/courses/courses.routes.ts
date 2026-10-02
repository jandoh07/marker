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

coursesRouter.use(resolveTenant, requireAuth, requireAdmin);

coursesRouter.get('/', listCoursesController);
coursesRouter.get('/:id', getCourseController);
coursesRouter.post('/', createCourseController);
coursesRouter.patch('/:id', updateCourseController);
coursesRouter.delete('/:id', deleteCourseController);
coursesRouter.post(
  '/bulk',
  upload.single('file'),
  bulkUploadCoursesController,
);
