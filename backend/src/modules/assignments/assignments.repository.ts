import { prisma } from '../../lib/prisma.ts';
import { Prisma } from '../../generated/prisma/client.ts';

export class AssignmentsRepository {
  async create(data: Prisma.AssignmentUncheckedCreateInput) {
    return prisma.assignment.create({
      data,
    });
  }

  async findAllByOffering(offeringId: string) {
    return prisma.assignment.findMany({
      where: { courseOfferingId: offeringId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllByOfferingWithStudentSubmission(
    offeringId: string,
    studentId: string,
  ) {
    return prisma.assignment.findMany({
      where: { courseOfferingId: offeringId },
      include: {
        submissions: {
          where: { studentId },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, offeringId: string) {
    return prisma.assignment.findFirst({
      where: { id, courseOfferingId: offeringId },
    });
  }

  async findByIdWithStudentSubmission(
    id: string,
    offeringId: string,
    studentId: string,
  ) {
    return prisma.assignment.findFirst({
      where: { id, courseOfferingId: offeringId },
      include: {
        submissions: {
          where: { studentId },
        },
      },
    });
  }

  async update(id: string, data: Prisma.AssignmentUpdateInput) {
    return prisma.assignment.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.assignment.delete({
      where: { id },
    });
  }

  async findAllSubmissions(assignmentId: string) {
    return prisma.assignmentSubmission.findMany({
      where: { assignmentId },
      include: {
        student: {
          select: {
            id: true,
            schoolId: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async findSubmission(assignmentId: string, studentId: string) {
    return prisma.assignmentSubmission.findUnique({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId,
        },
      },
    });
  }

  async findSubmissionById(submissionId: string, assignmentId: string) {
    return prisma.assignmentSubmission.findFirst({
      where: {
        id: submissionId,
        assignmentId,
      },
    });
  }

  async upsertSubmission(
    assignmentId: string,
    studentId: string,
    data: Omit<
      Prisma.AssignmentSubmissionUncheckedCreateInput,
      'assignmentId' | 'studentId'
    >,
  ) {
    return prisma.assignmentSubmission.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId,
        },
      },
      update: {
        ...data,
        submittedAt: new Date(),
      },
      create: {
        assignmentId,
        studentId,
        ...data,
      },
    });
  }

  async updateSubmissionGrade(
    submissionId: string,
    grade: number,
    feedback?: string | null,
  ) {
    return prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        grade,
        feedback,
        gradedAt: new Date(),
      },
    });
  }

  async findGlobal({
    userId,
    role,
    institutionId,
    courseOfferingId,
    status,
    page = 1,
    limit = 10,
  }: {
    userId: string;
    role: string;
    institutionId: string;
    courseOfferingId?: string;
    status?: 'upcoming' | 'past';
    page?: number;
    limit?: number;
  }) {
    const where: Prisma.AssignmentWhereInput = {
      courseOffering: {
        course: { institutionId },
        ...(courseOfferingId
          ? { id: courseOfferingId }
          : role === 'STUDENT'
            ? { enrollments: { some: { userId } } }
            : role === 'LECTURER'
              ? { lecturerId: userId }
              : {}),
      },
      ...(status === 'upcoming' ? { dueDate: { gte: new Date() } } : {}),
      ...(status === 'past' ? { dueDate: { lt: new Date() } } : {}),
    };

    const [total, items] = await Promise.all([
      prisma.assignment.count({ where }),
      prisma.assignment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: status === 'past' ? { dueDate: 'desc' } : { dueDate: 'asc' },
        include: {
          courseOffering: {
            select: {
              id: true,
              course: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
            },
          },
          ...(role === 'STUDENT'
            ? {
                submissions: {
                  where: { studentId: userId },
                },
              }
            : {}),
          _count: {
            select: {
              submissions: true,
            },
          },
        },
      }),
    ]);

    return {
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
}
