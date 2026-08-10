import type { User } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';

export class StudentsRepository {
  async findAllByInstitution(
    institutionId: string,
    pagination: { page: number; limit: number },
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where: { institutionId, role: 'STUDENT' },
        select: {
          id: true,
          email: true,
          schoolId: true,
          firstName: true,
          lastName: true,
          role: true,
          institutionId: true,
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({
        where: { institutionId, role: 'STUDENT' },
      }),
    ]);

    return { students, total, page, limit };
  }

  async findById(
    id: string,
    institutionId: string,
  ) {
    return prisma.user.findFirst({
      where: { id, institutionId, role: 'STUDENT' },
      select: {
        id: true,
        email: true,
        schoolId: true,
        firstName: true,
        lastName: true,
        role: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email?: string | null;
    schoolId?: string | null;
    password: string;
    institutionId: string;
  }) {
    return prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || null,
        schoolId: data.schoolId || null,
        password: data.password,
        role: 'STUDENT',
        institutionId: data.institutionId,
      },
      select: {
        id: true,
        email: true,
        schoolId: true,
        firstName: true,
        lastName: true,
        role: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async createMany(
    records: {
      firstName: string;
      lastName: string;
      email?: string | null;
      schoolId?: string | null;
      password: string;
      institutionId: string;
    }[],
  ) {
    return prisma.$transaction(
      records.map((data) =>
        prisma.user.create({
          data: {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email || null,
            schoolId: data.schoolId || null,
            password: data.password,
            role: 'STUDENT',
            institutionId: data.institutionId,
          },
          select: {
            id: true,
            email: true,
            schoolId: true,
            firstName: true,
            lastName: true,
            role: true,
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
    institutionId: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string | null;
      schoolId?: string | null;
    },
  ) {
    return prisma.user.update({
      where: { id },
      data: {
        ...data,
        ...(data.email === undefined ? {} : { email: data.email || null }),
        ...(data.schoolId === undefined ? {} : { schoolId: data.schoolId || null }),
      },
      select: {
        id: true,
        email: true,
        schoolId: true,
        firstName: true,
        lastName: true,
        role: true,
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
        prisma.user.update({
          where: { id },
          data,
          select: {
            id: true,
            email: true,
            schoolId: true,
            firstName: true,
            lastName: true,
            role: true,
            institutionId: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
      ),
    );
  }

  async delete(id: string): Promise<User> {
    return prisma.user.delete({ where: { id } });
  }

  async findExistingByEmailsOrSchoolIds(
    emails: string[],
    schoolIds: string[],
    institutionId: string,
  ) {
    const conditions = [];
    if (emails.length > 0) {
      conditions.push({ email: { in: emails }, institutionId });
    }
    if (schoolIds.length > 0) {
      conditions.push({ schoolId: { in: schoolIds }, institutionId });
    }

    if (conditions.length === 0) return [];

    return prisma.user.findMany({
      where: { OR: conditions },
      select: {
        id: true,
        email: true,
        schoolId: true,
        firstName: true,
        lastName: true,
      },
    });
  }
}
