import type { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.ts';
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from './auth.schema.ts';
import { env } from '../../config/env.ts';

const authService = new AuthService();
const isProduction = env.NODE_ENV === 'production';
const REFRESH_TOKEN_PATH = '/api/auth';

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax' as const,
  domain: env.ROOT_DOMAIN || undefined,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const sessionRoleCookieOptions = {
  ...refreshCookieOptions,
  path: '/',
};

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.tenantId) {
      res.status(400).json({ error: 'Tenant context missing.' });
      return;
    }

    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const { identifier, password } = validation.data;

    const result = await authService.login({
      identifier,
      password,
      institutionId: req.tenantId!,
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || 'Unknown',
      log: req.log,
    });

    res.cookie('refreshToken', result.rawRefreshToken, {
      ...refreshCookieOptions,
      path: REFRESH_TOKEN_PATH,
    });
    res.cookie('sessionRole', result.user.role, sessionRoleCookieOptions);

    res.status(200).json({
      message: 'Login successful',
      user: result.user,
      accessToken: result.accessToken,
      institution: result.institution,
    });
  } catch (error) {
    next(error);
  }
};

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const { rawRefreshToken, user, institution } = await authService.register({
      ...validation.data,
      log: req.log,
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || 'Unknown',
    });

    res.cookie('refreshToken', rawRefreshToken, {
      ...refreshCookieOptions,
      path: REFRESH_TOKEN_PATH,
    });
    res.cookie('sessionRole', user.role, sessionRoleCookieOptions);

    res.status(201).json({
      message: 'Institution and admin account registered successfully',
      user,
      institution,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshTokenController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;

    if (!rawRefreshToken) {
      res.status(401).json({ error: 'Refresh token missing.' });
      return;
    }

    const result = await authService.refreshToken({
      rawRefreshToken,
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || 'Unknown',
      log: req.log,
      institutionId: req.tenantId!,
    });

    res.cookie('refreshToken', result.rawRefreshToken, {
      ...refreshCookieOptions,
      path: REFRESH_TOKEN_PATH,
    });
    res.cookie('sessionRole', result.role, sessionRoleCookieOptions);

    res.status(200).json({
      message: 'Token refreshed successfully',
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    const user = await authService.getCurrentUser(req.userId);
    const { institution, ...userWithoutInstitution } = user as typeof user & {
      institution?: unknown;
    };

    res.status(200).json({
      user: userWithoutInstitution,
      institution,
    });
  } catch (error) {
    next(error);
  }
};

export const logoutController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;

    await authService.logout({
      rawRefreshToken,
      log: req.log,
    });

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      domain: env.ROOT_DOMAIN || undefined,
      path: REFRESH_TOKEN_PATH,
    });
    res.clearCookie('sessionRole', {
      ...sessionRoleCookieOptions,
      maxAge: undefined,
    });

    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const changePasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    const validation = changePasswordSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const { currentPassword, newPassword } = validation.data;

    await authService.changePassword({
      userId: req.userId,
      currentPassword,
      newPassword,
      log: req.log,
    });

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      domain: env.ROOT_DOMAIN || undefined,
      path: REFRESH_TOKEN_PATH,
    });
    res.clearCookie('sessionRole', {
      ...sessionRoleCookieOptions,
      maxAge: undefined,
    });

    res.status(200).json({
      message: 'Password changed successfully. Please log in again.',
    });
  } catch (error) {
    next(error);
  }
};

export const listSessionsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;
    const result = await authService.listSessions({
      userId: req.userId!,
      rawRefreshToken,
    });

    res.status(200).json({ data: result });
  } catch (error) {
    next(error);
  }
};

export const revokeSessionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const sessionId = req.params.sessionId as string;
    const rawRefreshToken = req.cookies?.refreshToken;

    await authService.revokeSession({
      userId: req.userId!,
      sessionId,
      rawRefreshToken,
      log: req.log,
    });

    res.status(200).json({ message: 'Session revoked successfully' });
  } catch (error) {
    next(error);
  }
};

export const revokeOtherSessionsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;

    await authService.revokeOtherSessions({
      userId: req.userId!,
      rawRefreshToken,
      log: req.log,
    });

    res
      .status(200)
      .json({ message: 'All other sessions revoked successfully' });
  } catch (error) {
    next(error);
  }
};
