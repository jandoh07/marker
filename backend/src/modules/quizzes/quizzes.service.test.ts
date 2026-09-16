import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QuizzesService } from './quizzes.service.ts';
import type { QuizzesRepository } from './quizzes.repository.ts';
import { AppError } from '../../lib/error.ts';

type MockRepo = Partial<QuizzesRepository>;

const QUIZ_ID = 'quiz-uuid-1';
const OFFERING_ID = 'offering-uuid-1';

const mockQuiz = {
  id: QUIZ_ID,
  title: 'Test Quiz',
  description: null,
  durationMins: 30,
  dueDate: new Date(Date.now() + 86_400_000), // tomorrow
  courseOfferingId: OFFERING_ID,
  createdAt: new Date(),
  updatedAt: new Date(),
  questions: [],
  attempts: [],
};

describe('QuizzesService - importQuestionsFromCsv', () => {
  let mockRepo: MockRepo;
  let quizzesService: QuizzesService;

  beforeEach(() => {
    mockRepo = {
      findById: vi.fn().mockResolvedValue(mockQuiz),
      countQuestions: vi.fn().mockResolvedValue(0),
      addQuestions: vi.fn().mockResolvedValue([]),
    };

    quizzesService = new QuizzesService(mockRepo as QuizzesRepository);
  });

  it('should parse and insert valid MCQ rows', async () => {
    const csv = [
      'type,questionText,points,optionA,optionB,optionC,optionD,correct',
      'MULTIPLE_CHOICE,What is 2+2?,1,3,4,5,6,B',
      'MULTIPLE_CHOICE,Capital of France?,2,Berlin,London,Paris,Madrid,C',
    ].join('\n');

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.created).toBe(2);
    expect(result.skipped).toBe(0);
    expect(result.errors).toHaveLength(0);
    expect(mockRepo.addQuestions).toHaveBeenCalledTimes(1);

    const [, insertedQuestions] = vi.mocked(mockRepo.addQuestions!).mock
      .calls[0];
    expect(insertedQuestions).toHaveLength(2);
    expect(insertedQuestions[0].type).toBe('MULTIPLE_CHOICE');
    expect(insertedQuestions[0].questionText).toBe('What is 2+2?');
    expect(insertedQuestions[0].points).toBe(1);

    const opts0 = insertedQuestions[0].options!;
    expect(opts0.find((o) => o.optionText === '4')?.isCorrect).toBe(true);
    expect(opts0.find((o) => o.optionText === '3')?.isCorrect).toBe(false);
    const opts1 = insertedQuestions[1].options!;
    expect(opts1.find((o) => o.optionText === 'Paris')?.isCorrect).toBe(true);
  });

  it('should parse and insert valid SHORT_ANSWER rows', async () => {
    const csv = [
      'type,questionText,points',
      "SHORT_ANSWER,Explain Newton's first law.,5",
      'SHORT_ANSWER,Define recursion.,3',
    ].join('\n');

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.created).toBe(2);
    expect(result.skipped).toBe(0);
    expect(result.errors).toHaveLength(0);

    const [, insertedQuestions] = vi.mocked(mockRepo.addQuestions!).mock
      .calls[0];
    expect(insertedQuestions[0].type).toBe('SHORT_ANSWER');
    expect(insertedQuestions[0].options).toBeUndefined();
  });

  it('should insert valid rows and report errors for invalid rows without aborting', async () => {
    const csv = [
      'type,questionText,points,optionA,optionB,correct',
      'MULTIPLE_CHOICE,Valid question?,1,Yes,No,A',
      'INVALID_TYPE,Bad type question?,1,Yes,No,A',
      'MULTIPLE_CHOICE,Negative points question?,-5,Yes,No,A',
      'SHORT_ANSWER,Another valid question.,2',
    ].join('\n');

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.created).toBe(2);
    expect(result.skipped).toBe(2);
    expect(result.errors).toHaveLength(2);

    expect(result.errors[0].row).toBe(2);
    expect(result.errors[0].messages[0]).toContain('type');

    expect(result.errors[1].row).toBe(3);
    expect(result.errors[1].messages[0]).toContain('points');
  });

  it('should reject MCQ rows with fewer than 2 options', async () => {
    const csv = [
      'type,questionText,points,optionA,correct',
      'MULTIPLE_CHOICE,Only one option?,1,Yes,A',
    ].join('\n');

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.created).toBe(0);
    expect(result.skipped).toBe(1);
    expect(result.errors[0].messages[0]).toContain('optionA and optionB');
  });

  it('should default points to 1 when the column is absent', async () => {
    const csv = ['type,questionText', 'SHORT_ANSWER,What is a variable?'].join(
      '\n',
    );

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.created).toBe(1);
    const [, insertedQuestions] = vi.mocked(mockRepo.addQuestions!).mock
      .calls[0];
    expect(insertedQuestions[0].points).toBe(1);
  });

  it('should offset question order by the current question count', async () => {
    vi.mocked(mockRepo.countQuestions!).mockResolvedValue(5);

    const csv = [
      'type,questionText',
      'SHORT_ANSWER,First new question.',
      'SHORT_ANSWER,Second new question.',
    ].join('\n');

    await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    const [, insertedQuestions] = vi.mocked(mockRepo.addQuestions!).mock
      .calls[0];
    expect(insertedQuestions[0].order).toBe(5);
    expect(insertedQuestions[1].order).toBe(6);
  });

  it('should accept snake_case and title case column name variants', async () => {
    const csv = [
      'Type,question_text,Points,OptionA,OptionB,Correct',
      'MULTIPLE_CHOICE,Does casing matter?,2,Yes,No,A',
    ].join('\n');

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.created).toBe(1);
    expect(result.errors).toHaveLength(0);
  });

  it('should not call addQuestions when all rows are invalid', async () => {
    const csv = [
      'type,questionText',
      'BAD_TYPE,Some question.',
      'ALSO_BAD,Another question.',
    ].join('\n');

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.created).toBe(0);
    expect(result.skipped).toBe(2);
    expect(mockRepo.addQuestions).not.toHaveBeenCalled();
  });

  it('should throw AppError 400 for a completely malformed CSV buffer', async () => {
    const bad = Buffer.from('"unclosed quote\nrow2,data');

    await expect(
      quizzesService.importQuestionsFromCsv(QUIZ_ID, OFFERING_ID, bad),
    ).rejects.toThrow(AppError);

    await expect(
      quizzesService.importQuestionsFromCsv(QUIZ_ID, OFFERING_ID, bad),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('should throw AppError 400 for an empty CSV file', async () => {
    const csv = 'type,questionText\n';

    await expect(
      quizzesService.importQuestionsFromCsv(
        QUIZ_ID,
        OFFERING_ID,
        Buffer.from(csv),
      ),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('should throw AppError 404 when the quiz does not exist in the offering', async () => {
    vi.mocked(mockRepo.findById!).mockResolvedValueOnce(null);

    const csv = 'type,questionText\nSHORT_ANSWER,Any question.';

    await expect(
      quizzesService.importQuestionsFromCsv(
        QUIZ_ID,
        OFFERING_ID,
        Buffer.from(csv),
      ),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('should report an error for rows with negative points', async () => {
    const csv = [
      'type,questionText,points',
      'SHORT_ANSWER,Negative points test.,-1',
    ].join('\n');

    const result = await quizzesService.importQuestionsFromCsv(
      QUIZ_ID,
      OFFERING_ID,
      Buffer.from(csv),
    );

    expect(result.skipped).toBe(1);
    expect(result.errors[0].messages[0]).toContain('points');
  });
});
