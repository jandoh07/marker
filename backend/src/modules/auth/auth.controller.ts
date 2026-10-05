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

export function getTenantCookieName(baseName: string, subdomain?: string): string {
  if (!subdomain) {
    return baseName;
  }
  return `${baseName}_${subdomain}`;
}

export function getTenantRefreshToken(req: Request, subdomain?: string): string | undefined {
  if (subdomain) {
    const tenantScoped = req.cookies?.[getTenantCookieName('refreshToken', subdomain)];
    if (tenantScoped) {
      return tenantScoped;
    }
  }
  return req.cookies?.refreshToken;
}

function getCookieDomain(req: Request): string | undefined {
  const host = req.hostname;
  const ipDnsMatch = host.match(/(?:\d{1,3}\.){3}\d{1,3}\.(?:sslip|nip)\.io$/);
  if (ipDnsMatch) {
    return ipDnsMatch[0];
  }
  return env.ROOT_DOMAIN || undefined;
}

function getRefreshCookieOptions(req: Request) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax' as const,
    domain: getCookieDomain(req),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function getSessionRoleCookieOptions(req: Request) {
  return {
    ...getRefreshCookieOptions(req),
    path: '/',
  };
}

function setTenantAuthCookies(
  res: Response,
  req: Request,
  params: { rawRefreshToken: string; role: string; subdomain?: string },
) {
  const { rawRefreshToken, role, subdomain } = params;
  const refreshCookieName = getTenantCookieName('refreshToken', subdomain);
  const sessionRoleCookieName = getTenantCookieName('sessionRole', subdomain);

  res.cookie(refreshCookieName, rawRefreshToken, {
    ...getRefreshCookieOptions(req),
    path: REFRESH_TOKEN_PATH,
  });
  res.cookie(sessionRoleCookieName, role, getSessionRoleCookieOptions(req));
}

function clearTenantAuthCookies(
  res: Response,
  req: Request,
  subdomain?: string,
) {
  const domain = getCookieDomain(req);
  const refreshCookieName = getTenantCookieName('refreshToken', subdomain);
  const sessionRoleCookieName = getTenantCookieName('sessionRole', subdomain);

  res.clearCookie(refreshCookieName, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    domain,
    path: REFRESH_TOKEN_PATH,
  });
  res.clearCookie(sessionRoleCookieName, {
    ...getSessionRoleCookieOptions(req),
    maxAge: undefined,
  });

  // Also clear unscoped legacy cookies if a subdomain was present, to avoid stale fallback cookies
  if (subdomain) {
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      domain,
      path: REFRESH_TOKEN_PATH,
    });
    res.clearCookie('sessionRole', {
      ...getSessionRoleCookieOptions(req),
      maxAge: undefined,
    });
  }
}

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

    setTenantAuthCookies(res, req, {
      rawRefreshToken: result.rawRefreshToken,
      role: result.user.role,
      subdomain: req.tenantSubdomain,
    });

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

    setTenantAuthCookies(res, req, {
      rawRefreshToken,
      role: user.role,
      subdomain: institution.subdomain,
    });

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
    const rawRefreshToken = getTenantRefreshToken(req, req.tenantSubdomain);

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

    setTenantAuthCookies(res, req, {
      rawRefreshToken: result.rawRefreshToken,
      role: result.role,
      subdomain: req.tenantSubdomain,
    });

    res.status(200).json({
      message: 'Token refreshed successfully',
      accessToken: result.accessToken,
    });
  } catch (error) {
    clearTenantAuthCookies(res, req, req.tenantSubdomain);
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
    const rawRefreshToken = getTenantRefreshToken(req, req.tenantSubdomain);

    await authService.logout({
      rawRefreshToken,
      log: req.log,
    });

    clearTenantAuthCookies(res, req, req.tenantSubdomain);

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

    clearTenantAuthCookies(res, req, req.tenantSubdomain);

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
    const rawRefreshToken = getTenantRefreshToken(req, req.tenantSubdomain);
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
    const rawRefreshToken = getTenantRefreshToken(req, req.tenantSubdomain);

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
    const rawRefreshToken = getTenantRefreshToken(req, req.tenantSubdomain);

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
