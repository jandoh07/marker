import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QuizzesService } from './quizzes.service.ts';
import type { QuizzesRepository } from './quizzes.repository.ts';

type MockRepo = Partial<QuizzesRepository>;

const QUIZ_ID = 'quiz-uuid-1';
const OFFERING_ID = 'offering-uuid-1';
const ATTEMPT_ID = 'attempt-uuid-1';
const STUDENT_ID = 'student-uuid-1';

function makeQuiz(questions: object[]) {
  return {
    id: QUIZ_ID,
    title: 'Test Quiz',
    description: null,
    durationMins: 30,
    dueDate: new Date(Date.now() + 86_400_000),
    startTime: null,
    courseOfferingId: OFFERING_ID,
    createdAt: new Date(),
    updatedAt: new Date(),
    questions,
    _count: { questions: questions.length },
    totalPoints: 10,
    attempts: [],
  } as any;
}

function makeAttempt(responses: object[]) {
  return {
    id: ATTEMPT_ID,
    quizId: QUIZ_ID,
    studentId: STUDENT_ID,
    status: 'IN_PROGRESS',
    score: null,
    maxScore: 10,
    startedAt: new Date(),
    submittedAt: null,
    responses,
  } as any;
}

describe('QuizzesService - submitAttempt', () => {
  let mockRepo: MockRepo;
  let quizzesService: QuizzesService;

  beforeEach(() => {
    mockRepo = {
      findAttemptById: vi.fn(),
      findById: vi.fn(),
      findByIdWithQuestions: vi.fn(),
      upsertResponse: vi.fn().mockResolvedValue({}),
      updateResponsePoints: vi.fn().mockResolvedValue({}),
      submitAttempt: vi.fn().mockResolvedValue({}),
    };

    quizzesService = new QuizzesService(mockRepo as QuizzesRepository);
  });

  describe('MULTIPLE_CHOICE questions', () => {
    it('should auto-grade a correct MCQ answer and set status GRADED', async () => {
      const question = {
        id: 'q1',
        type: 'MULTIPLE_CHOICE',
        points: 5,
        expectedAnswer: null,
        options: [
          { id: 'opt-correct', isCorrect: true },
          { id: 'opt-wrong', isCorrect: false },
        ],
      };

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: 'opt-correct',
            writtenAnswer: null,
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz([question]),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.updateResponsePoints).toHaveBeenCalledWith(
        ATTEMPT_ID,
        'q1',
        5,
      );
      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        5,
        'GRADED',
      );
    });

    it('should award 0 points for an incorrect MCQ answer', async () => {
      const question = {
        id: 'q1',
        type: 'MULTIPLE_CHOICE',
        points: 5,
        expectedAnswer: null,
        options: [
          { id: 'opt-correct', isCorrect: true },
          { id: 'opt-wrong', isCorrect: false },
        ],
      };

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: 'opt-wrong',
            writtenAnswer: null,
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz([question]),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.updateResponsePoints).toHaveBeenCalledWith(
        ATTEMPT_ID,
        'q1',
        0,
      );
      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        0,
        'GRADED',
      );
    });
  });

  describe('FILL_IN questions', () => {
    it('should auto-grade a correct FILL_IN answer (case-insensitive, trimmed)', async () => {
      const question = {
        id: 'q1',
        type: 'FILL_IN',
        points: 3,
        expectedAnswer: 'Turing Machine',
        options: [],
      };

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: null,
            writtenAnswer: 'turing machine',
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz([question]),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.updateResponsePoints).toHaveBeenCalledWith(
        ATTEMPT_ID,
        'q1',
        3,
      );
      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        3,
        'GRADED',
      );
    });

    it('should award 0 points for an incorrect FILL_IN answer', async () => {
      const question = {
        id: 'q1',
        type: 'FILL_IN',
        points: 3,
        expectedAnswer: 'Turing Machine',
        options: [],
      };

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: null,
            writtenAnswer: 'Von Neumann',
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz([question]),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.updateResponsePoints).toHaveBeenCalledWith(
        ATTEMPT_ID,
        'q1',
        0,
      );
      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        0,
        'GRADED',
      );
    });

    it('should fall back to manual grading when FILL_IN has no expectedAnswer', async () => {
      const question = {
        id: 'q1',
        type: 'FILL_IN',
        points: 3,
        expectedAnswer: null,
        options: [],
      };

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: null,
            writtenAnswer: 'Some answer',
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz([question]),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        null,
        'SUBMITTED',
      );
    });
  });

  describe('THEORY questions', () => {
    it('should always require manual grading and set status SUBMITTED', async () => {
      const question = {
        id: 'q1',
        type: 'THEORY',
        points: 10,
        expectedAnswer: null,
        options: [],
      };

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: null,
            writtenAnswer: 'A long essay...',
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz([question]),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        null,
        'SUBMITTED',
      );
    });
  });

  describe('Mixed question types', () => {
    it('should auto-grade MCQ + FILL_IN and go GRADED when no manual types present', async () => {
      const questions = [
        {
          id: 'q1',
          type: 'MULTIPLE_CHOICE',
          points: 4,
          expectedAnswer: null,
          options: [
            { id: 'opt-correct', isCorrect: true },
            { id: 'opt-wrong', isCorrect: false },
          ],
        },
        {
          id: 'q2',
          type: 'FILL_IN',
          points: 2,
          expectedAnswer: 'recursion',
          options: [],
        },
      ];

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: 'opt-correct',
            writtenAnswer: null,
          },
          {
            questionId: 'q2',
            selectedOptionId: null,
            writtenAnswer: 'Recursion',
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz(questions),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        6,
        'GRADED',
      );
    });

    it('should set SUBMITTED when mix includes a THEORY question', async () => {
      const questions = [
        {
          id: 'q1',
          type: 'MULTIPLE_CHOICE',
          points: 4,
          expectedAnswer: null,
          options: [
            { id: 'opt-correct', isCorrect: true },
            { id: 'opt-wrong', isCorrect: false },
          ],
        },
        {
          id: 'q2',
          type: 'THEORY',
          points: 10,
          expectedAnswer: null,
          options: [],
        },
      ];

      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(
        makeAttempt([
          {
            questionId: 'q1',
            selectedOptionId: 'opt-correct',
            writtenAnswer: null,
          },
          {
            questionId: 'q2',
            selectedOptionId: null,
            writtenAnswer: 'Essay answer here',
          },
        ]),
      );
      vi.mocked(mockRepo.findByIdWithQuestions!).mockResolvedValue(
        makeQuiz(questions),
      );

      await quizzesService.submitAttempt(
        QUIZ_ID,
        ATTEMPT_ID,
        OFFERING_ID,
        STUDENT_ID,
      );

      expect(mockRepo.submitAttempt).toHaveBeenCalledWith(
        ATTEMPT_ID,
        null,
        'SUBMITTED',
      );
    });
  });

  describe('Error cases', () => {
    it('should throw 404 when attempt is not found', async () => {
      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue(null);

      await expect(
        quizzesService.submitAttempt(
          QUIZ_ID,
          ATTEMPT_ID,
          OFFERING_ID,
          STUDENT_ID,
        ),
      ).rejects.toMatchObject({ status: 404 });
    });

    it('should throw 400 when attempt is already submitted', async () => {
      vi.mocked(mockRepo.findAttemptById!).mockResolvedValue({
        ...makeAttempt([]),
        status: 'SUBMITTED',
      });

      await expect(
        quizzesService.submitAttempt(
          QUIZ_ID,
          ATTEMPT_ID,
          OFFERING_ID,
          STUDENT_ID,
        ),
      ).rejects.toMatchObject({ status: 400 });
    });
  });

  describe('listGlobal', () => {
    it('should forward parameters to repository.findGlobal', async () => {
      mockRepo.findGlobal = vi.fn().mockResolvedValue({
        data: [],
        pagination: { page: 2, limit: 5, total: 0, totalPages: 1 },
      });

      const res = await quizzesService.listGlobal(
        'user-1',
        'STUDENT',
        'inst-1',
        { page: 2, limit: 5, status: 'upcoming' },
      );

      expect(mockRepo.findGlobal).toHaveBeenCalledWith({
        userId: 'user-1',
        role: 'STUDENT',
        institutionId: 'inst-1',
        courseOfferingId: undefined,
        status: 'upcoming',
        page: 2,
        limit: 5,
      });
      expect(res.pagination.page).toBe(2);
    });
  });
});
