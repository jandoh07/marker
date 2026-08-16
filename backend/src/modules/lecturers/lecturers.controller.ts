import type { Request, Response, NextFunction } from 'express';
import { LecturersService } from './lecturers.service.ts';
import {
  createLecturerSchema,
  updateLecturerSchema,
  bulkUploadOptionsSchema,
} from '@marker/shared';
import { z } from 'zod';

const lecturersService = new LecturersService();

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
});

export const listLecturersController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { page, limit, search } = paginationSchema.parse(req.query);
    const result = await lecturersService.list(
      req.tenantId!,
      { page, limit },
      search,
    );

    res.status(200).json({
      data: result.lecturers,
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

export const getLecturerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const lecturer = await lecturersService.getById(
      req.params.id as string,
      req.tenantId!,
    );

    res.status(200).json({
      data: lecturer,
    });
  } catch (error) {
    next(error);
  }
};

export const createLecturerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = createLecturerSchema.safeParse(req.body);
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

    const lecturer = await lecturersService.create(
      { ...validation.data, password: req.body.password },
      req.tenantId!,
    );

    res.status(201).json({
      data: lecturer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLecturerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = updateLecturerSchema.safeParse(req.body);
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

    const lecturer = await lecturersService.update(
      req.params.id as string,
      req.tenantId!,
      validation.data,
    );

    res.status(200).json({
      message: 'Lecturer updated successfully',
      data: lecturer,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLecturerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await lecturersService.delete(req.params.id as string, req.tenantId!);

    res.status(200).json({
      message: 'Lecturer deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const bulkUploadLecturersController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'CSV file is required.' });
      return;
    }

    const optionsValidation = bulkUploadOptionsSchema.safeParse(req.body);
    if (!optionsValidation.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: optionsValidation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const result = await lecturersService.bulkUpload(
      req.file.buffer,
      optionsValidation.data,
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
