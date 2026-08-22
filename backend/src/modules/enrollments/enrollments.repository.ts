import { prisma } from '../../lib/prisma.ts';

const enrollmentSelect = {
  id: true,
  userId: true,
  courseOfferingId: true,
  createdAt: true,
  user: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      schoolId: true,
    },
  },
} as const;

export class EnrollmentsRepository {
  async findByOffering(
    courseOfferingId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {
      courseOfferingId,
      ...(search?.trim()
        ? {
            user: {
              OR: [
                {
                  firstName: {
                    contains: search.trim(),
                    mode: 'insensitive',
                  },
                },
                {
                  lastName: { contains: search.trim(), mode: 'insensitive' },
                },
                { email: { contains: search.trim(), mode: 'insensitive' } },
                {
                  schoolId: { contains: search.trim(), mode: 'insensitive' },
                },
              ],
            },
          }
        : {}),
    };

    const [enrollments, total] = await Promise.all([
      prisma.enrollment.findMany({
        where,
        select: enrollmentSelect,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.enrollment.count({ where }),
    ]);

    return {
      enrollments: enrollments.map((e) => ({
        ...e,
        enrolledAt: e.createdAt.toISOString(),
      })),
      total,
      page,
      limit,
    };
  }

  async findEligibleStudents(
    courseOfferingId: string,
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const enrolled = await prisma.enrollment.findMany({
      where: { courseOfferingId },
      select: { userId: true },
    });
    const enrolledIds = enrolled.map((e) => e.userId);

    const where: any = {
      institutionId,
      role: 'STUDENT',
      id: enrolledIds.length > 0 ? { notIn: enrolledIds } : undefined,
      ...(search?.trim()
        ? {
            OR: [
              {
                firstName: { contains: search.trim(), mode: 'insensitive' },
              },
              { lastName: { contains: search.trim(), mode: 'insensitive' } },
              { email: { contains: search.trim(), mode: 'insensitive' } },
              { schoolId: { contains: search.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          schoolId: true,
        },
        skip,
        take: limit,
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      }),
      prisma.user.count({ where }),
    ]);

    return { students, total, page, limit };
  }

  async findById(id: string) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { id },
      select: enrollmentSelect,
    });
    if (!enrollment) return null;
    return { ...enrollment, enrolledAt: enrollment.createdAt.toISOString() };
  }

  async findByUserAndOffering(userId: string, courseOfferingId: string) {
    return prisma.enrollment.findUnique({
      where: { userId_courseOfferingId: { userId, courseOfferingId } },
    });
  }

  async create(data: { userId: string; courseOfferingId: string }) {
    const enrollment = await prisma.enrollment.create({
      data,
      select: enrollmentSelect,
    });
    return { ...enrollment, enrolledAt: enrollment.createdAt.toISOString() };
  }

  async createMany(entries: { userId: string; courseOfferingId: string }[]) {
    await prisma.enrollment.createMany({
      data: entries,
      skipDuplicates: true,
    });
  }

  async delete(id: string) {
    return prisma.enrollment.delete({ where: { id } });
  }
}
