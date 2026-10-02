import { QuizzesRepository } from './quizzes.repository.ts';
import { AppError } from '../../lib/error.ts';
import type {
  CreateQuizRequest,
  UpdateQuizRequest,
  SaveQuizResponseRequest,
  GradeQuizResponseRequest,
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

  async list(courseOfferingId: string, role: string, studentId?: string) {
    const quizzes = await this.quizzesRepository.findAllByOffering(
      courseOfferingId,
      studentId,
    );

    if (role === 'STUDENT') {
      const now = new Date();
      return quizzes.filter(
        (quiz: any) => !quiz.startTime || new Date(quiz.startTime) <= now,
      );
    }

    return quizzes;
  }

  async get(
    quizId: string,
    courseOfferingId: string,
    role: string,
    includeQuestions = false,
  ) {
    const shouldInclude = includeQuestions;
    const quiz = shouldInclude
      ? await this.quizzesRepository.findByIdWithQuestions(
          quizId,
          courseOfferingId,
          role === 'LECTURER',
        )
      : await this.quizzesRepository.findById(quizId, courseOfferingId);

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
    const quiz = await this.quizzesRepository.findByIdWithQuestions(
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
      if (existingAttempt.status === 'IN_PROGRESS') {
        return existingAttempt;
      }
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

    const quiz = await this.quizzesRepository.findByIdWithQuestions(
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

    const quiz = await this.quizzesRepository.findByIdWithQuestions(
      quizId,
      courseOfferingId,
      true,
    );
    if (!quiz) {
      throw new AppError(404, 'Quiz not found.');
    }

    let totalScore = 0;
    let needsManualGrading = false;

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
      } else if (question.type === 'FILL_IN') {
        const expected = question.expectedAnswer?.trim().toLowerCase() ?? '';
        if (expected) {
          const studentAnswer =
            response?.writtenAnswer?.trim().toLowerCase() ?? '';
          const isCorrect = studentAnswer === expected;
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
          needsManualGrading = true;
        }
      } else {
        needsManualGrading = true;
      }
    }

    const status = needsManualGrading ? 'SUBMITTED' : 'GRADED';
    const finalScore = needsManualGrading ? null : totalScore;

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

  async listGlobal(
    userId: string,
    role: string,
    institutionId: string,
    query: {
      page?: number;
      limit?: number;
      courseOfferingId?: string;
      status?: 'upcoming' | 'past';
    },
  ) {
    return this.quizzesRepository.findGlobal({
      userId,
      role,
      institutionId,
      courseOfferingId: query.courseOfferingId,
      status: query.status,
      page: query.page,
      limit: query.limit,
    });
  }
}
