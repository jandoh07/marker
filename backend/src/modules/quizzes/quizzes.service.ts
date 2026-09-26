import { QuizzesRepository } from './quizzes.repository.ts';
import { AppError } from '../../lib/error.ts';
import { parse } from 'csv-parse/sync';
import type {
  CreateQuizRequest,
  UpdateQuizRequest,
  SaveQuizResponseRequest,
  GradeQuizResponseRequest,
  QuizImportResult,
} from '@marker/shared';
import { CourseOfferingsRepository } from '../course-offerings/course-offerings.repository.ts';

export class QuizzesService {
  private quizzesRepository: QuizzesRepository;
  private courseOfferingsRepository: CourseOfferingsRepository;

  constructor(
    quizzesRepository = new QuizzesRepository(),
    courseOfferingsRepository = new CourseOfferingsRepository(),
  ) {
    this.quizzesRepository = quizzesRepository;
    this.courseOfferingsRepository = courseOfferingsRepository;
  }

  async create(
    courseOfferingId: string,
    institutionId: string,
    data: CreateQuizRequest,
  ) {
    const offering = await this.courseOfferingsRepository.findById(
      courseOfferingId,
      institutionId,
    );
    if (!offering) {
      throw new AppError(404, 'Course offering not found.');
    }
    return this.quizzesRepository.create(courseOfferingId, data);
  }

  async list(courseOfferingId: string, role: string) {
    const includeAnswers = role === 'LECTURER';
    const quizzes = await this.quizzesRepository.findAllByOffering(
      courseOfferingId,
      includeAnswers,
    );

    if (role === 'STUDENT') {
      const now = new Date();
      return quizzes.filter(
        (quiz: any) => !quiz.startTime || new Date(quiz.startTime) <= now,
      );
    }

    return quizzes;
  }

  async get(quizId: string, courseOfferingId: string, role: string) {
    const includeAnswers = role === 'LECTURER';
    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      includeAnswers,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }
    return quiz;
  }

  async update(
    quizId: string,
    courseOfferingId: string,
    data: UpdateQuizRequest,
  ) {
    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      true,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }
    return this.quizzesRepository.update(quizId, data);
  }

  async delete(quizId: string, courseOfferingId: string) {
    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      true,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }
    await this.quizzesRepository.delete(quizId);
  }

  async startAttempt(
    quizId: string,
    courseOfferingId: string,
    studentId: string,
  ) {
    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      false,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }

    if (new Date() > new Date(quiz.dueDate)) {
      throw new AppError(400, 'Quiz is past due.');
    }

    if (quiz.startTime && new Date() < new Date(quiz.startTime)) {
      throw new AppError(400, 'Quiz is not yet available.');
    }

    const existingAttempt = await this.quizzesRepository.findAttempt(
      quizId,
      studentId,
    );
    if (existingAttempt) {
      throw new AppError(
        400,
        'You have already attempted this quiz. Only one attempt is allowed.',
      );
    }

    const maxScore = quiz.questions.reduce(
      (sum: number, q: any) => sum + q.points,
      0,
    );
    return this.quizzesRepository.createAttempt(quizId, studentId, maxScore);
  }

  async saveResponse(
    quizId: string,
    attemptId: string,
    courseOfferingId: string,
    studentId: string,
    questionId: string,
    data: SaveQuizResponseRequest,
  ) {
    const attempt = await this.quizzesRepository.findAttemptById(attemptId);
    if (
      !attempt ||
      attempt.quizId !== quizId ||
      attempt.studentId !== studentId
    ) {
      throw new AppError(404, 'Attempt not found.');
    }

    if (attempt.status !== 'IN_PROGRESS') {
      throw new AppError(400, 'Attempt is already submitted.');
    }

    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      false,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }

    if (new Date() > new Date(quiz.dueDate)) {
      throw new AppError(400, 'Quiz is past due.');
    }

    const question = quiz.questions.find((q: any) => q.id === questionId);
    if (!question) {
      throw new AppError(404, 'Question not found.');
    }

    return this.quizzesRepository.upsertResponse(attemptId, questionId, data);
  }

  async submitAttempt(
    quizId: string,
    attemptId: string,
    courseOfferingId: string,
    studentId: string,
  ) {
    const attempt = await this.quizzesRepository.findAttemptById(attemptId);
    if (
      !attempt ||
      attempt.quizId !== quizId ||
      attempt.studentId !== studentId
    ) {
      throw new AppError(404, 'Attempt not found.');
    }

    if (attempt.status !== 'IN_PROGRESS') {
      throw new AppError(400, 'Attempt is already submitted.');
    }

    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      true,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }

    let totalScore = 0;
    let hasShortAnswers = false;

    for (const question of quiz.questions) {
      const response = attempt.responses.find(
        (r: any) => r.questionId === question.id,
      );

      if (question.type === 'MULTIPLE_CHOICE') {
        const correctOption = question.options.find(
          (opt: any) => opt.isCorrect,
        );
        const isCorrect =
          correctOption &&
          response &&
          correctOption.id === response.selectedOptionId;
        const pointsAwarded = isCorrect ? question.points : 0;
        totalScore += pointsAwarded;

        if (response) {
          await this.quizzesRepository.updateResponsePoints(
            attemptId,
            question.id,
            pointsAwarded,
          );
        } else {
          await this.quizzesRepository.upsertResponse(
            attemptId,
            question.id,
            {},
          );
          await this.quizzesRepository.updateResponsePoints(
            attemptId,
            question.id,
            0,
          );
        }
      } else {
        hasShortAnswers = true;
      }
    }

    const status = hasShortAnswers ? 'SUBMITTED' : 'GRADED';
    const finalScore = hasShortAnswers ? null : totalScore;

    return this.quizzesRepository.submitAttempt(attemptId, finalScore, status);
  }

  async getStudentAttempt(
    quizId: string,
    courseOfferingId: string,
    studentId: string,
  ) {
    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      false,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }
    return this.quizzesRepository.findAttempt(quizId, studentId);
  }

  async listAttempts(quizId: string, courseOfferingId: string) {
    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      false,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }
    return this.quizzesRepository.findAllAttempts(quizId);
  }

  async gradeResponse(
    quizId: string,
    attemptId: string,
    courseOfferingId: string,
    questionId: string,
    data: GradeQuizResponseRequest,
  ) {
    const attempt = await this.quizzesRepository.findAttemptById(attemptId);
    if (!attempt || attempt.quizId !== quizId) {
      throw new AppError(404, 'Quiz attempt not found.');
    }

    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      false,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }

    const response = attempt.responses.find(
      (r: any) => r.questionId === questionId,
    );
    if (!response) {
      throw new AppError(404, 'Response not found in this attempt.');
    }

    const question = response.question;
    if (data.pointsAwarded > question.points) {
      throw new AppError(
        400,
        `Points awarded cannot exceed maximum points (${question.points}).`,
      );
    }

    await this.quizzesRepository.gradeResponse(
      attemptId,
      questionId,
      data.pointsAwarded,
      data.feedback,
    );

    const updatedAttempt =
      await this.quizzesRepository.findAttemptById(attemptId);
    const allGraded = updatedAttempt?.responses.every(
      (r: any) => r.pointsAwarded !== null,
    );

    if (allGraded && updatedAttempt) {
      const totalScore = updatedAttempt.responses.reduce(
        (sum: number, r: any) => sum + (r.pointsAwarded || 0),
        0,
      );
      await this.quizzesRepository.updateAttemptScore(
        attemptId,
        totalScore,
        'GRADED',
      );
      return this.quizzesRepository.findAttemptById(attemptId);
    }

    return updatedAttempt;
  }

  async importQuestionsFromCsv(
    quizId: string,
    courseOfferingId: string,
    csvBuffer: Buffer,
  ): Promise<QuizImportResult> {
    const quiz = await this.quizzesRepository.findById(
      quizId,
      courseOfferingId,
      true,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }

    let records: Record<string, string>[];
    try {
      records = parse(csvBuffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true,
      });
    } catch {
      throw new AppError(400, 'Invalid CSV file format.');
    }

    if (!records || records.length === 0) {
      throw new AppError(400, 'CSV file is empty.');
    }

    const orderOffset = await this.quizzesRepository.countQuestions(quizId);

    const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;

    const toInsert: Array<{
      type: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER';
      questionText: string;
      points: number;
      order: number;
      options?: Array<{
        optionText: string;
        isCorrect: boolean;
        order: number;
      }>;
    }> = [];

    const errors: QuizImportResult['errors'] = [];
    let skipped = 0;

    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const rowNum = i + 1;

      const type = (
        raw.type ??
        raw.Type ??
        raw.question_type ??
        raw.questionType ??
        ''
      ).toUpperCase();

      const questionText =
        raw.questionText ??
        raw.question_text ??
        raw.QuestionText ??
        raw.question ??
        raw.Question ??
        '';

      const pointsRaw =
        raw.points ?? raw.Points ?? raw.mark ?? raw.marks ?? '1';
      const points = parseFloat(pointsRaw);

      const rowMessages: string[] = [];

      if (type !== 'MULTIPLE_CHOICE' && type !== 'SHORT_ANSWER') {
        rowMessages.push(
          `type: must be MULTIPLE_CHOICE or SHORT_ANSWER (got "${raw.type ?? ''}")`,
        );
      }
      if (!questionText) {
        rowMessages.push('questionText: is required');
      }
      if (isNaN(points) || points < 0) {
        rowMessages.push('points: must be a non-negative number');
      }

      if (rowMessages.length > 0) {
        errors.push({
          row: rowNum,
          data: raw as Record<string, string>,
          messages: rowMessages,
        });
        skipped++;
        continue;
      }

      let options:
        | Array<{ optionText: string; isCorrect: boolean; order: number }>
        | undefined;

      if (type === 'MULTIPLE_CHOICE') {
        const correctLetter = (
          raw.correct ??
          raw.Correct ??
          raw.answer ??
          raw.Answer ??
          ''
        ).toUpperCase();

        const builtOptions: Array<{
          optionText: string;
          isCorrect: boolean;
          order: number;
        }> = [];
        for (let k = 0; k < OPTION_KEYS.length; k++) {
          const letter = OPTION_KEYS[k];
          const text =
            raw[`option${letter}`] ??
            raw[`Option${letter}`] ??
            raw[`option_${letter.toLowerCase()}`] ??
            '';
          if (text) {
            builtOptions.push({
              optionText: text,
              isCorrect: correctLetter === letter,
              order: k,
            });
          }
        }

        if (builtOptions.length < 2) {
          errors.push({
            row: rowNum,
            data: raw as Record<string, string>,
            messages: [
              'MULTIPLE_CHOICE questions require at least optionA and optionB',
            ],
          });
          skipped++;
          continue;
        }

        options = builtOptions;
      }

      toInsert.push({
        type: type as 'MULTIPLE_CHOICE' | 'SHORT_ANSWER',
        questionText,
        points,
        order: orderOffset + toInsert.length,
        options,
      });
    }

    if (toInsert.length > 0) {
      await this.quizzesRepository.addQuestions(quizId, toInsert);
    }

    return { created: toInsert.length, skipped, errors };
  }
}
