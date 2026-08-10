import { Router } from 'express';
import multer from 'multer';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';
import {
  listStudentsController,
  getStudentController,
  createStudentController,
  updateStudentController,
  deleteStudentController,
  bulkUploadStudentsController,
} from './students.controller.ts';

const upload = multer({ storage: multer.memoryStorage() });

export const studentsRouter = Router();

studentsRouter.use(resolveTenant, requireAuth, requireAdmin);

studentsRouter.get('/', listStudentsController);
studentsRouter.get('/:id', getStudentController);
studentsRouter.post('/', createStudentController);
studentsRouter.patch('/:id', updateStudentController);
studentsRouter.delete('/:id', deleteStudentController);
studentsRouter.post('/bulk', upload.single('file'), bulkUploadStudentsController);
