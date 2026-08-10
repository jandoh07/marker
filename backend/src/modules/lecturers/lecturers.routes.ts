import { Router } from 'express';
import multer from 'multer';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';
import {
  listLecturersController,
  getLecturerController,
  createLecturerController,
  updateLecturerController,
  deleteLecturerController,
  bulkUploadLecturersController,
} from './lecturers.controller.ts';

const upload = multer({ storage: multer.memoryStorage() });

export const lecturersRouter = Router();

lecturersRouter.use(resolveTenant, requireAuth, requireAdmin);

lecturersRouter.get('/', listLecturersController);
lecturersRouter.get('/:id', getLecturerController);
lecturersRouter.post('/', createLecturerController);
lecturersRouter.patch('/:id', updateLecturerController);
lecturersRouter.delete('/:id', deleteLecturerController);
lecturersRouter.post('/bulk', upload.single('file'), bulkUploadLecturersController);
