import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { EnrollmentsService } from './enrollments.service.ts';
import {
  enrollSingleStudentSchema,
  enrollBulkStudentsSchema,
} from '@marker/shared';

const enrollmentsService = new EnrollmentsService();

const listQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const listEnrollmentsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await enrollmentsService.list(
      req.params.offeringId as string,
      req.tenantId!,
      { page: query.page, limit: query.limit },
      query.search,
    );

    res.status(200).json({
      data: result.enrollments,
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

export const listEligibleStudentsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await enrollmentsService.listEligible(
      req.params.offeringId as string,
      req.tenantId!,
      { page: query.page, limit: query.limit },
      query.search,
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

export const enrollStudentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = enrollSingleStudentSchema.safeParse(req.body);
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

    const enrollment = await enrollmentsService.enroll(
      req.params.offeringId as string,
      validation.data.studentId,
      req.tenantId!,
    );

    res.status(201).json({
      message: 'Student enrolled successfully',
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
};

export const enrollBulkController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = enrollBulkStudentsSchema.safeParse(req.body);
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

    const result = await enrollmentsService.enrollBulk(
      req.params.offeringId as string,
      validation.data.studentIds,
      req.tenantId!,
    );

    res.status(200).json({
      message: `${result.enrolled} student(s) enrolled${result.skipped > 0 ? `, ${result.skipped} skipped (already enrolled)` : ''}.`,
      enrolled: result.enrolled,
      skipped: result.skipped,
    });
  } catch (error) {
    next(error);
  }
};

export const unenrollStudentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await enrollmentsService.unenroll(
      req.params.id as string,
      req.params.offeringId as string,
      req.tenantId!,
    );

    res.status(200).json({ message: 'Student unenrolled successfully' });
  } catch (error) {
    next(error);
  }
};
