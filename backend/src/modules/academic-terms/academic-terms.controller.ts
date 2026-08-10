import type { Request, Response, NextFunction } from 'express';
import { AcademicTermsService } from './academic-terms.service.ts';
import { z } from 'zod';
import {
  createAcademicTermSchema,
  updateAcademicTermSchema,
} from '@marker/shared';

const academicTermsService = new AcademicTermsService();

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listAcademicTermsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const pagination = paginationSchema.parse(req.query);
    const result = await academicTermsService.list(req.tenantId!, pagination);

    res.status(200).json({
      data: result.terms,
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

export const getCurrentAcademicTermController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const term = await academicTermsService.getCurrentTerm(req.tenantId!);

    res.status(200).json({
      data: term,
    });
  } catch (error) {
    next(error);
  }
};

export const getAcademicTermController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const term = await academicTermsService.getById(
      req.params.id as string,
      req.tenantId!,
    );

    res.status(200).json({
      data: term,
    });
  } catch (error) {
    next(error);
  }
};

export const createAcademicTermController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = createAcademicTermSchema.safeParse(req.body);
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

    const term = await academicTermsService.create(
      validation.data,
      req.tenantId!,
    );

    res.status(201).json({
      message: 'Academic term created successfully',
      data: term,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAcademicTermController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = updateAcademicTermSchema.safeParse(req.body);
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

    const term = await academicTermsService.update(
      req.params.id as string,
      req.tenantId!,
      validation.data,
    );

    res.status(200).json({
      message: 'Academic term updated successfully',
      data: term,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAcademicTermController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await academicTermsService.delete(req.params.id as string, req.tenantId!);

    res.status(200).json({
      message: 'Academic term deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
