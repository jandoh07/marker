import type { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.ts';
import { loginSchema } from './auth.schema.ts';

const authService = new AuthService();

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
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: 'Login successful',
      user: result.user,
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// export const registerController = async (req: Request, res: Response) => {}

// export const refreshTokenController = async (req: Request, res: Response) => {}

// export const getCurrentUserController = async (req: Request, res: Response) => {}

// export const logoutController = async (req: Request, res: Response) => {}

// export const changePasswordController = async (req: Request, res: Response) => {}
