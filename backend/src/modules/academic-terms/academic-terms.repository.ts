import { prisma } from '../../lib/prisma.ts';

export class AcademicTermsRepository {
  async findAllByInstitution(
    institutionId: string,
    pagination: { page: number; limit: number },
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [terms, total] = await Promise.all([
      prisma.academicTerm.findMany({
        where: { institutionId },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          institutionId: true,
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: limit,
        orderBy: { startDate: 'desc' },
      }),
      prisma.academicTerm.count({
        where: { institutionId },
      }),
    ]);

    return { terms, total, page, limit };
  }

  async findCurrentTerm(institutionId: string) {
    const now = new Date();

    // 1. Try finding term active right now
    const current = await prisma.academicTerm.findFirst({
      where: {
        institutionId,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { startDate: 'desc' },
    });

    if (current) return current;

    // 2. Fallback to latest starting term for institution
    return prisma.academicTerm.findFirst({
      where: { institutionId },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async findById(id: string, institutionId: string) {
    return prisma.academicTerm.findFirst({
      where: { id, institutionId },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async create(data: {
    name: string;
    startDate: Date;
    endDate: Date;
    institutionId: string;
  }) {
    return prisma.academicTerm.create({
      data: {
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        institutionId: data.institutionId,
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(
    id: string,
    institutionId: string,
    data: {
      name?: string;
      startDate?: Date;
      endDate?: Date;
    },
  ) {
    return prisma.academicTerm.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        institutionId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async delete(id: string) {
    return prisma.academicTerm.delete({ where: { id } });
  }
}
