import type { Course } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';

export class CoursesRepository {
  async findAllByInstitution(
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {
      institutionId,
      ...(search?.trim()
        ? {
            OR: [
              { name: { contains: search.trim(), mode: 'insensitive' } },
              { code: { contains: search.trim(), mode: 'insensitive' } },
              { description: { contains: search.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        select: {
          id: true,
          name: true,
          code: true,
          description: true,
          institutionId: true,
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.course.count({
        where,
      }),
    ]);

    return { courses, total, page, limit };
  }

  async findStudentCourses(
    userId: string,
    institutionId: string,
    pagination: { page: number; limit: number },
    termId?: string,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const whereCondition = {
      enrollments: { some: { userId } },
      course: { institutionId },
      ...(termId ? { termId } : {}),
    };

    const [offerings, total] = await Promise.all([
      prisma.courseOffering.findMany({
        where: whereCondition,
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
          createdAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.courseOffering.count({ where: whereCondition }),
    ]);

    return { offerings, total, page, limit };
  }

  async findLecturerCourses(
    lecturerId: string,
    institutionId: string,
    pagination: { page: number; limit: number },
    termId?: string,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const whereCondition = {
      lecturerId,
      course: { institutionId },
      ...(termId ? { termId } : {}),
    };

    const [offerings, total] = await Promise.all([
      prisma.courseOffering.findMany({
        where: whereCondition,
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
          createdAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.courseOffering.count({ where: whereCondition }),
    ]);

    return { offerings, total, page, limit };
  }

  async findById(id: string, institutionId: string) {
    return prisma.course.findFirst({
      where: { id, institutionId },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
        courseOfferings: {
          select: {
            id: true,
            termId: true,
            lecturerId: true,
            term: {
              select: {
                id: true,
                name: true,
                startDate: true,
                endDate: true,
              },
            },
          },
        },
      },
    });
  }

  async create(data: {
    name: string;
    code: string;
    description?: string | null;
    institutionId: string;
  }) {
    return prisma.course.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description || null,
        institutionId: data.institutionId,
      },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async createMany(
    records: {
      name: string;
      code: string;
      description?: string | null;
      institutionId: string;
    }[],
  ) {
    return prisma.$transaction(
      records.map((data) =>
        prisma.course.create({
          data: {
            name: data.name,
            code: data.code,
            description: data.description || null,
            institutionId: data.institutionId,
          },
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
            institutionId: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
      ),
    );
  }

  async update(
    id: string,
    data: {
      name?: string;
      code?: string;
      description?: string | null;
    },
  ) {
    return prisma.course.update({
      where: { id },
      data: {
        ...data,
        ...(data.description === undefined
          ? {}
          : { description: data.description || null }),
      },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateMany(
    updates: { id: string; data: Record<string, unknown> }[],
  ) {
    return prisma.$transaction(
      updates.map(({ id, data }) =>
        prisma.course.update({
          where: { id },
          data,
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
            institutionId: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
      ),
    );
  }

  async delete(id: string): Promise<Course> {
    return prisma.course.delete({ where: { id } });
  }

  async findExistingByCodes(codes: string[], institutionId: string) {
    if (codes.length === 0) return [];

    return prisma.course.findMany({
      where: {
        code: { in: codes },
        institutionId,
      },
      select: {
        id: true,
        name: true,
        code: true,
      },
    });
  }
}
