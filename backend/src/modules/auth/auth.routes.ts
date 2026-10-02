import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth.ts';
import {
  changePasswordController,
  getCurrentUserController,
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
  listSessionsController,
  revokeSessionController,
  revokeOtherSessionsController,
} from './auth.controller.ts';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';

export const authRouter = Router();

authRouter.post('/register', registerController);

authRouter.use(resolveTenant);
authRouter.post('/refresh', refreshTokenController);
authRouter.post('/login', loginController);

authRouter.use(requireAuth);
authRouter.get('/me', getCurrentUserController);
authRouter.post('/logout', logoutController);
authRouter.patch('/change-password', changePasswordController);
authRouter.get('/sessions', listSessionsController);
authRouter.delete('/sessions/:sessionId', revokeSessionController);
authRouter.post('/sessions/revoke-others', revokeOtherSessionsController);

