import type { InstitutionSettingsUpdateInput } from '../../generated/prisma/models.ts';
import { prisma } from '../../lib/prisma.ts';

export class InstitutionsRepository {
  async getSettings(institutionId: string) {
    return prisma.institutionSettings.findUnique({
      where: { institutionId },
    });
  }

  async updateSettings(
    institutionId: string,
    data: InstitutionSettingsUpdateInput,
  ) {
    return prisma.institutionSettings.update({
      where: { institutionId },
      data,
    });
  }

  async incrementSchoolIdSequence(institutionId: string) {
    return prisma.institutionSettings.update({
      where: { institutionId },
      data: {
        schoolIdSequence: { increment: 1 },
      },
    });
  }

  async findInstitutionById(institutionId: string) {
    return prisma.institution.findUnique({
      where: { id: institutionId },
    });
  }

  async updateInstitutionLogo(institutionId: string, logoUrl: string | null) {
    return prisma.institution.update({
      where: { id: institutionId },
      data: { logoUrl },
    });
  }

  async updateInstitutionName(institutionId: string, name: string) {
    return prisma.institution.update({
      where: { id: institutionId },
      data: { name },
    });
  }

  async findInstitutionBySubdomain(subdomain: string) {
    return prisma.institution.findUnique({
      where: { subdomain },
    });
  }

  async updateInstitutionSubdomain(institutionId: string, subdomain: string) {
    return prisma.institution.update({
      where: { id: institutionId },
      data: { subdomain },
    });
  }

  async revokeAllInstitutionSessions(institutionId: string) {
    return prisma.session.updateMany({
      where: {
        user: {
          institutionId,
        },
        isRevoked: false,
      },
      data: {
        isRevoked: true,
      },
    });
  }

  async getInstitutionExportData(institutionId: string) {
    const [
      institution,
      settings,
      users,
      terms,
      courses,
      courseOfferings,
      enrollments,
      resources,
      assignments,
      submissions,
      quizzes,
      quizAttempts,
    ] = await Promise.all([
      prisma.institution.findUnique({
        where: { id: institutionId },
        select: {
          id: true,
          name: true,
          subdomain: true,
          logoUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.institutionSettings.findUnique({
        where: { institutionId },
        select: {
          id: true,
          generateSchoolId: true,
          schoolIdPattern: true,
          schoolIdSequence: true,
          schoolIdZeroPad: true,
          passwordPattern: true,
          allowUserPasswordChange: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.findMany({
        where: { institutionId },
        select: {
          id: true,
          schoolId: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.academicTerm.findMany({
        where: { institutionId },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { startDate: 'asc' },
      }),
      prisma.course.findMany({
        where: { institutionId },
        select: {
          id: true,
          code: true,
          name: true,
          description: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { code: 'asc' },
      }),
      prisma.courseOffering.findMany({
        where: {
          course: { institutionId },
        },
        select: {
          id: true,
          course: { select: { code: true, name: true } },
          term: { select: { name: true } },
          lecturerId: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.enrollment.findMany({
        where: {
          courseOffering: {
            course: { institutionId },
          },
        },
        select: {
          id: true,
          courseOffering: {
            select: {
              course: { select: { code: true } },
              term: { select: { name: true } },
            },
          },
          user: {
            select: {
              schoolId: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          createdAt: true,
        },
      }),
      prisma.courseResource.findMany({
        where: {
          courseOffering: {
            course: { institutionId },
          },
        },
        select: {
          id: true,
          title: true,
          description: true,
          fileUrl: true,
          fileType: true,
          fileSize: true,
          courseOffering: {
            select: {
              course: { select: { code: true } },
              term: { select: { name: true } },
            },
          },
          createdAt: true,
        },
      }),
      prisma.assignment.findMany({
        where: {
          courseOffering: {
            course: { institutionId },
          },
        },
        select: {
          id: true,
          title: true,
          description: true,
          maxScore: true,
          dueDate: true,
          courseOffering: {
            select: {
              course: { select: { code: true } },
              term: { select: { name: true } },
            },
          },
          createdAt: true,
        },
      }),
      prisma.assignmentSubmission.findMany({
        where: {
          assignment: {
            courseOffering: {
              course: { institutionId },
            },
          },
        },
        select: {
          id: true,
          assignment: {
            select: {
              title: true,
              courseOffering: {
                select: {
                  course: { select: { code: true } },
                },
              },
            },
          },
          student: {
            select: {
              schoolId: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          grade: true,
          feedback: true,
          submittedAt: true,
        },
      }),
      prisma.quiz.findMany({
        where: {
          courseOffering: {
            course: { institutionId },
          },
        },
        select: {
          id: true,
          title: true,
          description: true,
          durationMins: true,
          dueDate: true,
          courseOffering: {
            select: {
              course: { select: { code: true } },
              term: { select: { name: true } },
            },
          },
          questions: {
            select: {
              id: true,
              type: true,
              questionText: true,
              points: true,
              order: true,
              options: {
                select: {
                  id: true,
                  optionText: true,
                  isCorrect: true,
                },
              },
            },
            orderBy: { order: 'asc' },
          },
          createdAt: true,
        },
      }),
      prisma.quizAttempt.findMany({
        where: {
          quiz: {
            courseOffering: {
              course: { institutionId },
            },
          },
        },
        select: {
          id: true,
          quiz: {
            select: {
              title: true,
              courseOffering: {
                select: {
                  course: { select: { code: true } },
                },
              },
            },
          },
          student: {
            select: {
              schoolId: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          score: true,
          maxScore: true,
          status: true,
          startedAt: true,
          submittedAt: true,
        },
      }),
    ]);

    return {
      institution,
      settings,
      users,
      terms,
      courses,
      courseOfferings,
      enrollments,
      resources,
      assignments,
      submissions,
      quizzes,
      quizAttempts,
    };
  }

  async deleteInstitution(institutionId: string) {
    return prisma.institution.delete({
      where: { id: institutionId },
    });
  }
}
