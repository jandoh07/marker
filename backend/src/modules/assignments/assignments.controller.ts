import { AssignmentsService } from './assignments.service.ts';
import type { Request, Response, NextFunction } from 'express';
import {
  createAssignmentSchema,
  updateAssignmentSchema,
  submitAssignmentSchema,
  gradeSubmissionSchema,
  generatePresignedUrlRequestSchema,
} from '@marker/shared';

const assignmentsService = new AssignmentsService();

export const createAssignmentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const validatedData = createAssignmentSchema.parse(req.body);

    const assignment = await assignmentsService.create(
      offeringId,
      req.tenantId!,
      {
        title: validatedData.title,
        description: validatedData.description,
        attachments: validatedData.attachments
          ? validatedData.attachments
          : null,
        maxScore: validatedData.maxScore,
        dueDate: validatedData.dueDate,
      },
    );

    res.status(201).json({
      message: 'Assignment created successfully',
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

export const listAssignmentsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const role = req.role;
    const assignments = await assignmentsService.list(
      offeringId,
      role!,
      role === 'STUDENT' ? req.userId : undefined,
    );

    res.status(200).json({ data: assignments });
  } catch (error) {
    next(error);
  }
};

export const getAssignmentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const assignmentId = req.params.assignmentId as string;
    const role = req.role;
    const assignment = await assignmentsService.get(
      assignmentId,
      offeringId,
      role!,
      role === 'STUDENT' ? req.userId : undefined,
    );

    res.status(200).json({ data: assignment });
  } catch (error) {
    next(error);
  }
};

export const updateAssignmentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const assignmentId = req.params.assignmentId as string;
    const validatedData = updateAssignmentSchema.parse(req.body);

    const assignment = await assignmentsService.update(
      assignmentId,
      offeringId,
      {
        title: validatedData.title,
        description: validatedData.description,
        attachments:
          validatedData.attachments !== undefined
            ? validatedData.attachments
            : undefined,
        maxScore: validatedData.maxScore,
        dueDate: validatedData.dueDate,
      },
    );

    res.status(200).json({
      message: 'Assignment updated successfully',
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAssignmentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const assignmentId = req.params.assignmentId as string;
    await assignmentsService.delete(assignmentId, offeringId);
    res.status(200).json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const listSubmissionsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const assignmentId = req.params.assignmentId as string;
    const submissions = await assignmentsService.listSubmissions(
      assignmentId,
      offeringId,
    );
    res.status(200).json({ data: submissions });
  } catch (error) {
    next(error);
  }
};

export const submitAssignmentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const assignmentId = req.params.assignmentId as string;
    const userId = req.userId!;
    const validatedData = submitAssignmentSchema.parse(req.body);

    const submission = await assignmentsService.submit(
      assignmentId,
      offeringId,
      userId,
      {
        description: validatedData.description,
        attachments: validatedData.attachments
          ? validatedData.attachments
          : null,
      },
    );

    res.status(201).json({
      message: 'Assignment submitted successfully',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

export const gradeSubmissionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const assignmentId = req.params.assignmentId as string;
    const submissionId = req.params.submissionId as string;
    const validatedData = gradeSubmissionSchema.parse(req.body);

    const submission = await assignmentsService.gradeSubmission(
      assignmentId,
      offeringId,
      submissionId,
      validatedData,
    );

    res.status(200).json({
      message: 'Submission graded successfully',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

export const generatePresignedUrlController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const validatedData = generatePresignedUrlRequestSchema.parse(req.body);
    const { url, fields, key, fileUrl } =
      await assignmentsService.generatePresignedUrl(
        offeringId,
        validatedData.fileType,
        validatedData.fileExt,
      );
    res.status(200).json({ data: { url, fields, key, fileUrl } });
  } catch (error) {
    next(error);
  }
};

export const listGlobalAssignmentsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId!;
    const role = req.role!;
    const institutionId = req.tenantId!;

    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string, 10) || 10);
    const courseOfferingId = req.query.courseOfferingId as string | undefined;
    const status = req.query.status as 'upcoming' | 'past' | undefined;

    const result = await assignmentsService.listGlobal(
      userId,
      role,
      institutionId,
      { page, limit, courseOfferingId, status },
    );

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
