import { prisma } from '../../lib/prisma.ts';
import { Prisma } from '../../generated/prisma/client.ts';
import type { CreateQuizRequest, UpdateQuizRequest } from '@marker/shared';

export class QuizzesRepository {
  async create(courseOfferingId: string, data: CreateQuizRequest) {
    const { questions, ...quizData } = data;

    return prisma.quiz.create({
      data: {
        title: quizData.title,
        description: quizData.description,
        durationMins: quizData.durationMins,
        startTime: quizData.startTime ? new Date(quizData.startTime) : null,
        dueDate: new Date(quizData.dueDate),
        courseOfferingId,
        questions: {
          create: questions?.map((q, idx) => ({
            type: q.type,
            questionText: q.questionText,
            points: q.points,
            order: q.order ?? idx,
            options: {
              create: q.options?.map((opt, optIdx) => ({
                optionText: opt.optionText,
                isCorrect: opt.isCorrect,
                order: opt.order ?? optIdx,
              })),
            },
          })),
        },
      },
      include: {
        questions: {
          include: {
            options: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async findAllByOffering(courseOfferingId: string, includeAnswers = false) {
    return prisma.quiz.findMany({
      where: { courseOfferingId },
      include: {
        questions: {
          include: {
            options: includeAnswers
              ? true
              : {
                  select: {
                    id: true,
                    questionId: true,
                    order: true,
                    optionText: true,
                  },
                },
          },
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, courseOfferingId: string, includeAnswers = false) {
    return prisma.quiz.findFirst({
      where: { id, courseOfferingId },
      include: {
        questions: {
          include: {
            options: includeAnswers
              ? true
              : {
                  select: {
                    id: true,
                    questionId: true,
                    order: true,
                    optionText: true,
                  },
                },
          },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async update(id: string, data: UpdateQuizRequest) {
    // NOTE: This only updates quiz metadata (title, description, durationMins, dueDate).
    // Question updates (add/remove/reorder) require a full delta comparison and are not
    // handled here. To support question editing, implement a dedicated question management
    // endpoint that handles create/update/delete per question individually.
    const updateData: Prisma.QuizUpdateInput = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.durationMins !== undefined)
      updateData.durationMins = data.durationMins;
    if (data.startTime !== undefined)
      updateData.startTime = data.startTime ? new Date(data.startTime) : null;
    if (data.dueDate !== undefined) updateData.dueDate = new Date(data.dueDate);

    return prisma.quiz.update({
      where: { id },
      data: updateData,
      include: {
        questions: {
          include: { options: true },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async delete(id: string) {
    return prisma.quiz.delete({
      where: { id },
    });
  }

  async findAttempt(quizId: string, studentId: string) {
    return prisma.quizAttempt.findFirst({
      where: { quizId, studentId },
      include: {
        responses: true,
      },
    });
  }

  async createAttempt(quizId: string, studentId: string, maxScore: number) {
    return prisma.quizAttempt.create({
      data: {
        quizId,
        studentId,
        maxScore,
        status: 'IN_PROGRESS',
      },
    });
  }

  async upsertResponse(
    attemptId: string,
    questionId: string,
    data: { selectedOptionId?: string | null; writtenAnswer?: string | null },
  ) {
    return prisma.quizResponse.upsert({
      where: { attemptId_questionId: { attemptId, questionId } },
      create: {
        attemptId,
        questionId,
        selectedOptionId: data.selectedOptionId,
        writtenAnswer: data.writtenAnswer,
      },
      update: {
        selectedOptionId: data.selectedOptionId,
        writtenAnswer: data.writtenAnswer,
      },
    });
  }

  async updateResponsePoints(
    attemptId: string,
    questionId: string,
    pointsAwarded: number | null,
  ) {
    return prisma.quizResponse.update({
      where: { attemptId_questionId: { attemptId, questionId } },
      data: {
        pointsAwarded,
        gradedAt: pointsAwarded !== null ? new Date() : null,
      },
    });
  }

  async submitAttempt(
    attemptId: string,
    finalScore: number | null,
    status: 'SUBMITTED' | 'GRADED',
  ) {
    return prisma.quizAttempt.update({
      where: { id: attemptId },
      data: {
        status,
        score: finalScore,
        submittedAt: new Date(),
      },
      include: { responses: true },
    });
  }

  async findAllAttempts(quizId: string) {
    return prisma.quizAttempt.findMany({
      where: { quizId },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            schoolId: true,
          },
        },
        responses: {
          include: {
            question: true,
            selectedOption: true,
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async findAttemptById(attemptId: string) {
    return prisma.quizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        responses: {
          include: {
            question: true,
            selectedOption: true,
          },
        },
      },
    });
  }

  async gradeResponse(
    attemptId: string,
    questionId: string,
    pointsAwarded: number,
    feedback?: string | null,
  ) {
    return prisma.quizResponse.update({
      where: { attemptId_questionId: { attemptId, questionId } },
      data: {
        pointsAwarded,
        feedback,
        gradedAt: new Date(),
      },
    });
  }

  async updateAttemptScore(
    attemptId: string,
    totalScore: number,
    status: 'SUBMITTED' | 'GRADED',
  ) {
    return prisma.quizAttempt.update({
      where: { id: attemptId },
      data: {
        score: totalScore,
        status,
      },
    });
  }

  async countQuestions(quizId: string): Promise<number> {
    return prisma.quizQuestion.count({ where: { quizId } });
  }

  async addQuestions(
    quizId: string,
    questions: Array<{
      type: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER';
      questionText: string;
      points: number;
      order: number;
      options?: Array<{
        optionText: string;
        isCorrect: boolean;
        order: number;
      }>;
    }>,
  ) {
    return prisma.$transaction(
      questions.map((q) =>
        prisma.quizQuestion.create({
          data: {
            quizId,
            type: q.type,
            questionText: q.questionText,
            points: q.points,
            order: q.order,
            options: {
              create: q.options?.map((opt) => ({
                optionText: opt.optionText,
                isCorrect: opt.isCorrect,
                order: opt.order,
              })),
            },
          },
          include: { options: true },
        }),
      ),
    );
  }
}
