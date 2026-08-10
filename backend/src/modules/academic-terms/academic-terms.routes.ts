import { Router } from 'express';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';
import {
  listAcademicTermsController,
  getCurrentAcademicTermController,
  getAcademicTermController,
  createAcademicTermController,
  updateAcademicTermController,
  deleteAcademicTermController,
} from './academic-terms.controller.ts';

export const academicTermsRouter = Router();

academicTermsRouter.use(resolveTenant, requireAuth);

academicTermsRouter.get('/', listAcademicTermsController);
academicTermsRouter.get('/current', getCurrentAcademicTermController);
academicTermsRouter.get('/:id', getAcademicTermController);

academicTermsRouter.post('/', requireAdmin, createAcademicTermController);
academicTermsRouter.patch('/:id', requireAdmin, updateAcademicTermController);
academicTermsRouter.delete('/:id', requireAdmin, deleteAcademicTermController);
