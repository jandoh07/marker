import type { Request, Response, NextFunction } from 'express';
import { env } from '../../config/env.ts';
import { institutionsService } from './institutions.service.ts';
import { getTenantCookieName } from '../auth/auth.controller.ts';
import {
  deleteInstitutionSchema,
  updateInstitutionNameSchema,
  updateInstitutionSettingsSchema,
  updateSubdomainSchema,
} from '@marker/shared';

export const changeSubdomainController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const userId = req.userId!;
    const { newSubdomain, currentPassword } = updateSubdomainSchema.parse(
      req.body,
    );

    const result = await institutionsService.changeSubdomain({
      institutionId,
      userId,
      newSubdomain,
      currentPassword,
      log: req.log,
    });

    const isProduction = env.NODE_ENV === 'production';
    const host = req.hostname;
    const ipDnsMatch = host.match(/(?:\d{1,3}\.){3}\d{1,3}\.(?:sslip|nip)\.io$/);
    const domain = ipDnsMatch ? ipDnsMatch[0] : (env.ROOT_DOMAIN || undefined);
    const oldSubdomain = req.tenantSubdomain;

    if (oldSubdomain) {
      res.clearCookie(getTenantCookieName('refreshToken', oldSubdomain), {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        domain,
        path: '/api/auth',
      });
      res.clearCookie(getTenantCookieName('sessionRole', oldSubdomain), {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        domain,
        path: '/',
      });
    }

    res.json(result);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res
        .status(400)
        .json({ message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
};

export const exportDataController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const formatQuery = (req.query.format as string)?.toLowerCase();
    const format = formatQuery === 'csv' ? 'csv' : 'json';

    await institutionsService.exportInstitutionData({
      institutionId,
      format,
      res,
    });
  } catch (error: any) {
    next(error);
  }
};

export const getInstitutionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const institution = await institutionsService.getInstitution(institutionId);
    res.json({
      message: 'Institution fetched successfully',
      data: institution,
    });
  } catch (error: any) {
    next(error);
  }
};

export const updateNameController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const { name } = updateInstitutionNameSchema.parse(req.body);
    const institution = await institutionsService.updateName(
      institutionId,
      name,
    );
    res.json({
      message: 'Institution name updated successfully',
      data: institution,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res
        .status(400)
        .json({ message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
};

export const uploadLogoController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const result = await institutionsService.uploadLogo(
      institutionId,
      req.file,
    );
    res.json({
      message: 'Institution logo uploaded successfully',
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

export const deleteLogoController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const result = await institutionsService.deleteLogo(institutionId);
    res.json(result);
  } catch (error: any) {
    next(error);
  }
};

export const getSettingsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const settings = await institutionsService.getSettings(institutionId);
    res.json({
      message: 'Institution settings fetched successfully',
      data: settings,
    });
  } catch (error: any) {
    next(error);
  }
};

export const updateSettingsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const data = updateInstitutionSettingsSchema.parse(req.body);
    const settings = await institutionsService.updateSettings(
      institutionId,
      data,
    );
    res.json({
      message: 'Institution settings updated successfully',
      data: settings,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res
        .status(400)
        .json({ message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
};

export const deleteInstitutionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const institutionId = req.tenantId!;
    const userId = req.userId!;
    const input = deleteInstitutionSchema.parse(req.body);

    const result = await institutionsService.deleteInstitution({
      institutionId,
      userId,
      ...input,
      log: req.log,
    });

    const isProduction = env.NODE_ENV === 'production';
    const host = req.hostname;
    const ipDnsMatch = host.match(/(?:\d{1,3}\.){3}\d{1,3}\.(?:sslip|nip)\.io$/);
    const domain = ipDnsMatch ? ipDnsMatch[0] : (env.ROOT_DOMAIN || undefined);
    const subdomain = req.tenantSubdomain;

    const refreshCookieName = getTenantCookieName('refreshToken', subdomain);
    const sessionRoleCookieName = getTenantCookieName('sessionRole', subdomain);

    res.clearCookie(refreshCookieName, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      domain,
      path: '/api/auth',
    });
    res.clearCookie(sessionRoleCookieName, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      domain,
      path: '/',
    });

    if (subdomain) {
      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        domain,
        path: '/api/auth',
      });
      res.clearCookie('sessionRole', {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        domain,
        path: '/',
      });
    }

    res.json(result);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res
        .status(400)
        .json({ message: 'Validation error', errors: error.errors });
    } else {
      next(error);
    }
  }
};
