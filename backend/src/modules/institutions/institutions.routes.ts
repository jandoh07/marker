import { Router } from 'express';
import multer from 'multer';
import {
  changeSubdomainController,
  exportDataController,
  getInstitutionController,
  updateNameController,
  uploadLogoController,
  deleteLogoController,
  deleteInstitutionController,
  getSettingsController,
  updateSettingsController,
} from './institutions.controller.ts';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

export const institutionsRouter = Router();

institutionsRouter.use(resolveTenant);

institutionsRouter.get('/', getInstitutionController);
institutionsRouter.delete(
  '/',
  requireAuth,
  requireAdmin,
  deleteInstitutionController,
);
institutionsRouter.patch(
  '/name',
  requireAuth,
  requireAdmin,
  updateNameController,
);
institutionsRouter.get(
  '/export',
  requireAuth,
  requireAdmin,
  exportDataController,
);
institutionsRouter.patch(
  '/subdomain',
  requireAuth,
  requireAdmin,
  changeSubdomainController,
);
institutionsRouter.post(
  '/logo',
  requireAuth,
  requireAdmin,
  upload.single('file'),
  uploadLogoController,
);
institutionsRouter.delete(
  '/logo',
  requireAuth,
  requireAdmin,
  deleteLogoController,
);
institutionsRouter.get('/settings', requireAuth, getSettingsController);
institutionsRouter.patch(
  '/settings',
  requireAuth,
  requireAdmin,
  updateSettingsController,
);
