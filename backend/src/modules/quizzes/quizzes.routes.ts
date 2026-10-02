import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireLecturer } from '../../middleware/require-lecturer.ts';
import { resolveTenant } from '../../middleware/resolve-tenant.ts';

import {
  createQuizController,
  listQuizzesController,
  getQuizController,
  updateQuizController,
  deleteQuizController,
  startAttemptController,
  saveResponseController,
  submitAttemptController,
  listAttemptsController,
  gradeResponseController,
  listGlobalQuizzesController,
} from './quizzes.controller.ts';

export const quizzesRouter = Router({ mergeParams: true });

quizzesRouter.use(requireAuth);

quizzesRouter.get('/', listQuizzesController);
quizzesRouter.get('/:quizId', getQuizController);
quizzesRouter.post('/', requireLecturer, createQuizController);
quizzesRouter.patch('/:quizId', requireLecturer, updateQuizController);
quizzesRouter.delete('/:quizId', requireLecturer, deleteQuizController);
quizzesRouter.get('/:quizId/attempts', requireLecturer, listAttemptsController);
quizzesRouter.patch(
  '/:quizId/attempts/:attemptId/questions/:questionId/grade',
  requireLecturer,
  gradeResponseController,
);
quizzesRouter.post('/:quizId/attempts', startAttemptController);
quizzesRouter.put(
  '/:quizId/attempts/:attemptId/responses/:questionId',
  saveResponseController,
);
quizzesRouter.post(
  '/:quizId/attempts/:attemptId/submit',
  submitAttemptController,
);

export const globalQuizzesRouter = Router();
globalQuizzesRouter.use(resolveTenant, requireAuth);
globalQuizzesRouter.get('/', listGlobalQuizzesController);
