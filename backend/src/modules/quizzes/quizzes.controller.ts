import type { Request, Response, NextFunction } from 'express';
import { QuizzesService } from './quizzes.service.ts';
import {
  createQuizSchema,
  updateQuizSchema,
  saveQuizResponseSchema,
  submitQuizAttemptSchema,
  gradeQuizResponseSchema,
} from '@marker/shared';

const quizzesService = new QuizzesService();

export const createQuizController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const validatedData = createQuizSchema.parse(req.body);

    const quiz = await quizzesService.create(
      offeringId,
      req.tenantId!,
      validatedData,
    );
    res.status(201).json({ data: quiz });
  } catch (error) {
    next(error);
  }
};

export const listQuizzesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const role = req.role!;
    const quizzes = await quizzesService.list(
      offeringId,
      role,
      role === 'STUDENT' ? req.userId : undefined,
    );
    res.status(200).json({ data: quizzes });
  } catch (error) {
    next(error);
  }
};

export const getQuizController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;
    const role = req.role!;
    const includeQuestions = req.query.includeQuestions === 'true';

    let attempt = null;
    if (role === 'STUDENT') {
      attempt = await quizzesService.getStudentAttempt(
        quizId,
        offeringId,
        req.userId!,
      );
    }

    const shouldInclude =
      role === 'LECTURER'
        ? includeQuestions
        : Boolean(
            attempt && (includeQuestions || attempt.status === 'IN_PROGRESS'),
          );

    const quiz = await quizzesService.get(
      quizId,
      offeringId,
      role,
      shouldInclude,
    );

    res.status(200).json({ data: { ...quiz, attempt } });
  } catch (error) {
    next(error);
  }
};

export const updateQuizController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;
    const validatedData = updateQuizSchema.parse(req.body);

    const quiz = await quizzesService.update(quizId, offeringId, validatedData);
    res.status(200).json({ data: quiz });
  } catch (error) {
    next(error);
  }
};

export const deleteQuizController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;
    await quizzesService.delete(quizId, offeringId);
    res.status(200).json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const startAttemptController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;
    const studentId = req.userId!;

    const attempt = await quizzesService.startAttempt(
      quizId,
      offeringId,
      studentId,
    );

    res.status(201).json({ message: 'Quiz started', data: attempt });
  } catch (error) {
    next(error);
  }
};

export const saveResponseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;
    const attemptId = req.params.attemptId as string;
    const questionId = req.params.questionId as string;
    const studentId = req.userId!;

    const validatedData = saveQuizResponseSchema.parse(req.body);
    const response = await quizzesService.saveResponse(
      quizId,
      attemptId,
      offeringId,
      studentId,
      questionId,
      validatedData,
    );

    res.status(200).json({ message: 'Response saved', data: response });
  } catch (error) {
    next(error);
  }
};

export const submitAttemptController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;
    const attemptId = req.params.attemptId as string;
    const studentId = req.userId!;

    submitQuizAttemptSchema.parse(req.body ?? {});

    const attempt = await quizzesService.submitAttempt(
      quizId,
      attemptId,
      offeringId,
      studentId,
    );

    res
      .status(200)
      .json({ message: 'Quiz submitted successfully', data: attempt });
  } catch (error) {
    next(error);
  }
};

export const listAttemptsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;

    const attempts = await quizzesService.listAttempts(quizId, offeringId);
    res.status(200).json({ data: attempts });
  } catch (error) {
    next(error);
  }
};

export const gradeResponseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;
    const attemptId = req.params.attemptId as string;
    const questionId = req.params.questionId as string;

    const validatedData = gradeQuizResponseSchema.parse(req.body);

    const attempt = await quizzesService.gradeResponse(
      quizId,
      attemptId,
      offeringId,
      questionId,
      validatedData,
    );
    res
      .status(200)
      .json({ message: 'Response graded successfully', data: attempt });
  } catch (error) {
    next(error);
  }
};

export const listGlobalQuizzesController = async (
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

    const result = await quizzesService.listGlobal(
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
