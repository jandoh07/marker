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
    const quizzes = await quizzesService.list(offeringId, role);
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

    const quiz = await quizzesService.get(quizId, offeringId, role);

    let attempt = null;
    if (role === 'STUDENT') {
      attempt = await quizzesService.getStudentAttempt(
        quizId,
        offeringId,
        req.userId!,
      );
    }

    res.status(200).json({ data: { quiz, attempt } });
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

    submitQuizAttemptSchema.parse(req.body);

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

export const importQuestionsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'CSV file is required.' });
      return;
    }

    const offeringId = req.params.offeringId as string;
    const quizId = req.params.quizId as string;

    const result = await quizzesService.importQuestionsFromCsv(
      quizId,
      offeringId,
      req.file.buffer,
    );

    res.status(200).json({
      message: `Import complete: ${result.created} question(s) added, ${result.skipped} skipped.`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

