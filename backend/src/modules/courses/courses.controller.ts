import type { Request, Response, NextFunction } from 'express';
import { CoursesService } from './courses.service.ts';
import { createCourseSchema, updateCourseSchema } from '@marker/shared';
import { z } from 'zod';

const coursesService = new CoursesService();

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  termId: z.string().optional(),
  search: z.string().optional(),
});

export const listCoursesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { page, limit, termId, search } = paginationSchema.parse(req.query);

    const result = await coursesService.list(
      req.tenantId!,
      { userId: req.userId!, role: req.role! },
      { page, limit },
      termId,
      search,
    );

    res.status(200).json({
      data: result.courses,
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

export const getCourseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const course = await coursesService.getById(
      req.params.id as string,
      req.tenantId!,
    );

    res.status(200).json({
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

export const createCourseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = createCourseSchema.safeParse(req.body);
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

    const course = await coursesService.create(
      validation.data,
      req.tenantId!,
    );

    res.status(201).json({
      message: 'Course created successfully',
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCourseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = updateCourseSchema.safeParse(req.body);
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

    const course = await coursesService.update(
      req.params.id as string,
      req.tenantId!,
      validation.data,
    );

    res.status(200).json({
      message: 'Course updated successfully',
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCourseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await coursesService.delete(req.params.id as string, req.tenantId!);

    res.status(200).json({
      message: 'Course deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const bulkUploadCoursesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'CSV file is required.' });
      return;
    }

    const overrideDuplicates =
      req.body.overrideDuplicates === 'true' ||
      req.body.overrideDuplicates === true;

    const result = await coursesService.bulkUpload(
      req.file.buffer,
      overrideDuplicates,
      req.tenantId!,
      req.log,
    );

    res.status(200).json({
      message: 'Bulk upload processed',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
