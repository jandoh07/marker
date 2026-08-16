import type { Request, Response, NextFunction } from 'express';
import { institutionsService } from './institutions.service.js';
import { updateInstitutionSettingsSchema } from '@marker/shared';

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
