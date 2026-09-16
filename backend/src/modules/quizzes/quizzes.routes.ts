import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireLecturer } from '../../middleware/require-lecturer.ts';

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
  importQuestionsController,
} from './quizzes.controller.ts';

const upload = multer({ storage: multer.memoryStorage() });

export const quizzesRouter = Router({ mergeParams: true });

quizzesRouter.use(requireAuth);

quizzesRouter.get('/', listQuizzesController);
quizzesRouter.get('/:quizId', getQuizController);
quizzesRouter.post('/', requireLecturer, createQuizController);
quizzesRouter.patch('/:quizId', requireLecturer, updateQuizController);
quizzesRouter.delete('/:quizId', requireLecturer, deleteQuizController);
quizzesRouter.post(
  '/:quizId/questions/import',
  requireLecturer,
  upload.single('file'),
  importQuestionsController,
);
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

