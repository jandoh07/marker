import type { NextFunction, Request, Response } from 'express';
import { CourseOfferingsRepository } from '../modules/course-offerings/course-offerings.repository.ts';

const offeringsRepo = new CourseOfferingsRepository();

export const requireOffering = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const offeringId = req.params.offeringId as string;
    const institutionId = req.tenantId;

    if (!offeringId) {
      res
        .status(400)
        .json({ error: 'Course offering ID is required in the path' });
      return;
    }

    if (!institutionId) {
      res.status(401).json({ error: 'Tenant ID is required' });
      return;
    }

    const offering = await offeringsRepo.findById(offeringId, institutionId);

    if (!offering) {
      res.status(404).json({ error: 'Course offering not found' });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};
