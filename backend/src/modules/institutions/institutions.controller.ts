import type { Request, Response, NextFunction } from 'express';
import { institutionsService } from './institutions.service.ts';
import {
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
