import { Router } from 'express';
import {
  getSettingsController,
  updateSettingsController,
} from './institutions.controller.ts';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireAdmin } from '../../middleware/require-admin.ts';

export const institutionsRouter = Router();

institutionsRouter.use(resolveTenant, requireAuth);
institutionsRouter.get('/settings', getSettingsController);
institutionsRouter.patch('/settings', requireAdmin, updateSettingsController);
