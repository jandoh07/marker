import type { Request, Response, NextFunction } from 'express';
import { StudentsService } from './students.service.ts';
import {
  createStudentSchema,
  updateStudentSchema,
  bulkUploadOptionsSchema,
} from '@marker/shared';
import { z } from 'zod';

const studentsService = new StudentsService();

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
});

export const listStudentsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { page, limit, search } = paginationSchema.parse(req.query);
    const result = await studentsService.list(
      req.tenantId!,
      { page, limit },
      search,
    );

    res.status(200).json({
      data: result.students,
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

export const getStudentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const student = await studentsService.getById(
      req.params.id as string,
      req.tenantId!,
    );

    res.status(200).json({
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const createStudentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = createStudentSchema.safeParse(req.body);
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

    const student = await studentsService.create(
      validation.data,
      req.tenantId!,
    );

    res.status(201).json({
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const updateStudentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = updateStudentSchema.safeParse(req.body);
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

    const student = await studentsService.update(
      req.params.id as string,
      req.tenantId!,
      validation.data,
    );

    res.status(200).json({
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStudentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await studentsService.delete(req.params.id as string, req.tenantId!);

    res.status(200).json({
      message: 'Student deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const bulkUploadStudentsController = async (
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

    const result = await studentsService.bulkUpload(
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
