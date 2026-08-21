import { prisma } from '../../lib/prisma.ts';

export class CourseOfferingsRepository {
  async findByTerm(
    termId: string,
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    let matchingLecturerIds: string[] = [];
    if (search?.trim()) {
      const lecturers = await prisma.user.findMany({
        where: {
          institutionId,
          role: 'LECTURER',
          OR: [
            { firstName: { contains: search.trim(), mode: 'insensitive' } },
            { lastName: { contains: search.trim(), mode: 'insensitive' } },
            { email: { contains: search.trim(), mode: 'insensitive' } },
          ],
        },
        select: { id: true },
      });
      matchingLecturerIds = lecturers.map((l) => l.id);
    }

    const where: any = {
      termId,
      course: { institutionId },
      ...(search?.trim()
        ? {
            OR: [
              {
                course: {
                  name: { contains: search.trim(), mode: 'insensitive' },
                },
              },
              {
                course: {
                  code: { contains: search.trim(), mode: 'insensitive' },
                },
              },
              {
                course: {
                  description: { contains: search.trim(), mode: 'insensitive' },
                },
              },
              ...(matchingLecturerIds.length > 0
                ? [{ lecturerId: { in: matchingLecturerIds } }]
                : []),
            ],
          }
        : {}),
    };

    const [offerings, total] = await Promise.all([
      prisma.courseOffering.findMany({
        where,
        select: {
          id: true,
          courseId: true,
          termId: true,
          lecturerId: true,
          course: {
            select: {
              id: true,
              name: true,
              code: true,
              description: true,
            },
          },
          term: {
            select: {
              id: true,
              name: true,
              startDate: true,
              endDate: true,
            },
          },
          _count: {
            select: {
              enrollments: true,
            },
          },
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.courseOffering.count({ where }),
    ]);

    const lecturerIds = [...new Set(offerings.map((o) => o.lecturerId))];
    const lecturers = await prisma.user.findMany({
      where: { id: { in: lecturerIds } },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        schoolId: true,
      },
    });

    const lecturerMap = new Map(lecturers.map((l) => [l.id, l]));

    const formattedOfferings = offerings.map((o) => ({
      id: o.id,
      courseId: o.courseId,
      termId: o.termId,
      lecturerId: o.lecturerId,
      course: o.course,
      term: o.term,
      lecturer: lecturerMap.get(o.lecturerId) || null,
      enrollmentsCount: o._count.enrollments,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt?.toISOString(),
    }));

    return {
      offerings: formattedOfferings,
      total,
      page,
      limit,
    };
  }

  async findById(id: string, institutionId: string) {
    const offering = await prisma.courseOffering.findFirst({
      where: {
        id,
        course: { institutionId },
      },
      select: {
        id: true,
        courseId: true,
        termId: true,
        lecturerId: true,
        course: {
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
          },
        },
        term: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!offering) return null;

    const lecturer = await prisma.user.findUnique({
      where: { id: offering.lecturerId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        schoolId: true,
      },
    });

    return {
      id: offering.id,
      courseId: offering.courseId,
      termId: offering.termId,
      lecturerId: offering.lecturerId,
      course: offering.course,
      term: offering.term,
      lecturer: lecturer || null,
      enrollmentsCount: offering._count.enrollments,
      createdAt: offering.createdAt.toISOString(),
      updatedAt: offering.updatedAt?.toISOString(),
    };
  }

  async findOfferingByCourseAndTerm(courseId: string, termId: string) {
    return prisma.courseOffering.findUnique({
      where: {
        courseId_termId: {
          courseId,
          termId,
        },
      },
    });
  }

  async create(data: { courseId: string; termId: string; lecturerId: string }) {
    return prisma.courseOffering.create({
      data: {
        courseId: data.courseId,
        termId: data.termId,
        lecturerId: data.lecturerId,
      },
      select: {
        id: true,
        courseId: true,
        termId: true,
        lecturerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(
    id: string,
    data: {
      lecturerId: string;
    },
  ) {
    return prisma.courseOffering.update({
      where: { id },
      data: {
        lecturerId: data.lecturerId,
      },
      select: {
        id: true,
        courseId: true,
        termId: true,
        lecturerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async delete(id: string) {
    return prisma.courseOffering.delete({
      where: { id },
    });
  }
}
