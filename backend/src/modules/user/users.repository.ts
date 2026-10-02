import type { User, Role } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';

export const userSelectFields = {
  id: true,
  email: true,
  schoolId: true,
  firstName: true,
  lastName: true,
  role: true,
  institutionId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class UsersRepository {
  async findAllByInstitution(
    institutionId: string,
    role: Role,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const trimmedSearch = search?.trim();
    const where: any = {
      institutionId,
      role,
      ...(trimmedSearch
        ? {
            OR: [
              { firstName: { contains: trimmedSearch, mode: 'insensitive' } },
              { lastName: { contains: trimmedSearch, mode: 'insensitive' } },
              { email: { contains: trimmedSearch, mode: 'insensitive' } },
              { schoolId: { contains: trimmedSearch, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: userSelectFields,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({
        where,
      }),
    ]);

    return { users, total, page, limit };
  }

  async findById(id: string, institutionId: string, role?: Role) {
    return prisma.user.findFirst({
      where: {
        id,
        institutionId,
        ...(role ? { role } : {}),
      },
      select: userSelectFields,
    });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email?: string | null;
    schoolId?: string | null;
    password: string;
    role: Role;
    institutionId: string;
  }) {
    return prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || null,
        schoolId: data.schoolId || null,
        password: data.password,
        role: data.role,
        institutionId: data.institutionId,
      },
      select: userSelectFields,
    });
  }

  async createMany(
    records: {
      firstName: string;
      lastName: string;
      email?: string | null;
      schoolId?: string | null;
      password: string;
      role: Role;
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
            role: data.role,
            institutionId: data.institutionId,
          },
          select: userSelectFields,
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
      password?: string | null;
    },
    role?: Role,
  ) {
    const { password, email, schoolId, ...rest } = data;
    return prisma.user.update({
      where: { id },
      data: {
        ...rest,
        ...(email === undefined ? {} : { email: email || null }),
        ...(schoolId === undefined ? {} : { schoolId: schoolId || null }),
        ...(password != null ? { password } : {}),
      },
      select: userSelectFields,
    });
  }

  async updateMany(updates: { id: string; data: Record<string, unknown> }[]) {
    return prisma.$transaction(
      updates.map(({ id, data }) =>
        prisma.user.update({
          where: { id },
          data,
          select: userSelectFields,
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

  async revokeAllUserSessions(userId: string): Promise<void> {
    await prisma.session.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
  }
}

export const usersRepository = new UsersRepository();
