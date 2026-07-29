import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth.ts';
import {
  //   changePasswordController,
  //   getCurrentUserController,
  loginController,
  //   logoutController,
  //   refreshTokenController,
  //   registerController,
} from './auth.controller.ts';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';

export const authRouter = Router();

authRouter.post('/login', resolveTenant, loginController);
// authRouter.post('/register', registerController);
// authRouter.post('/refresh', refreshTokenController);

// authRouter.get('/me', requireAuth, getCurrentUserController);
// authRouter.post('/logout', requireAuth, logoutController);
// authRouter.patch('/change-password', requireAuth, changePasswordController);
