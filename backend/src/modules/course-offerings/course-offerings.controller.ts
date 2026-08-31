import type { Request, Response, NextFunction } from 'express';
import { CourseOfferingsService } from './course-offerings.service.ts';
import { z } from 'zod';
import {
  createCourseOfferingSchema,
  updateCourseOfferingSchema,
} from '@marker/shared';

const courseOfferingsService = new CourseOfferingsService();

const listQuerySchema = z.object({
  termId: z
    .uuid({ message: 'Valid termId query parameter must be a UUID.' })
    .optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const listCourseOfferingsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await courseOfferingsService.list(
      query.termId,
      req.tenantId!,
      { page: query.page, limit: query.limit },
      req.userId!,
      req.role!,
      query.search,
    );

    res.status(200).json({
      data: result.offerings,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / result.limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCourseOfferingController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const offering = await courseOfferingsService.getById(
      req.params.id as string,
      req.tenantId!,
    );

    res.status(200).json({
      data: offering,
    });
  } catch (error) {
    next(error);
  }
};

export const createCourseOfferingController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = createCourseOfferingSchema.safeParse(req.body);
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

    const offering = await courseOfferingsService.create(
      validation.data,
      req.tenantId!,
    );

    res.status(201).json({
      message: 'Course assigned to academic term successfully',
      data: offering,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCourseOfferingController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = updateCourseOfferingSchema.safeParse(req.body);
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

    const offering = await courseOfferingsService.update(
      req.params.id as string,
      validation.data,
      req.tenantId!,
    );

    res.status(200).json({
      message: 'Course offering updated successfully',
      data: offering,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCourseOfferingController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await courseOfferingsService.delete(req.params.id as string, req.tenantId!);

    res.status(200).json({
      message: 'Course offering removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
