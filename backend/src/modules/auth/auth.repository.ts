import type {
  Institution,
  Session,
  User,
} from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';

export class AuthRepository {
  async findUserByIdentifier(
    identifier: string,
    institutionId: string,
  ): Promise<(User & { institution: Institution }) | null> {
    return prisma.user.findFirst({
      where: {
        institutionId,
        OR: [{ email: identifier }, { schoolId: identifier }],
      },
      include: { institution: true },
    });
  }

  async findInstitutionBySubdomain(
    subdomain: string,
  ): Promise<Institution | null> {
    return prisma.institution.findFirst({
      where: { subdomain },
    });
  }

  async createInstitutionWithAdmin(data: {
    institutionName: string;
    subdomain: string;
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const institution = await tx.institution.create({
        data: {
          name: data.institutionName,
          subdomain: data.subdomain,
          settings: {
            create: {},
          },
        },
      });

      const adminUser = await tx.user.create({
        data: {
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          password: data.passwordHash,
          role: 'ADMIN',
          institutionId: institution.id,
        },
      });

      return { institution, adminUser };
    });
  }

  async createSession(data: {
    userId: string;
    familyId: string;
    tokenHash: string;
    userAgent: string;
    ipAddress: string;
    expiresAt: Date;
  }): Promise<Session> {
    return prisma.session.create({
      data: {
        userId: data.userId,
        familyId: data.familyId,
        tokenHash: data.tokenHash,
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findSessionByTokenHash(
    tokenHash: string,
  ): Promise<(Session & { user: User & { institution: Institution } }) | null> {
    return prisma.session.findFirst({
      where: {
        OR: [{ tokenHash: tokenHash }, { previousTokenHash: tokenHash }],
      },
      include: {
        user: { include: { institution: true } },
      },
    });
  }

  async rotateSession(params: {
    sessionId: string;
    newTokenHash: string;
    previousTokenHash: string;
    expiresAt: Date;
  }): Promise<Session> {
    return prisma.session.update({
      where: { id: params.sessionId },
      data: {
        tokenHash: params.newTokenHash,
        previousTokenHash: params.previousTokenHash,
        expiresAt: params.expiresAt,
      },
    });
  }

  async revokeSessionFamily(familyId: string): Promise<void> {
    await prisma.session.updateMany({
      where: { familyId },
      data: { isRevoked: true },
    });
  }

  async findUserById(
    userId: string,
  ): Promise<(User & { institution: Institution }) | null> {
    return prisma.user.findUnique({
      where: { id: userId },
      include: { institution: true },
    });
  }

  async revokeSessionByTokenHash(tokenHash: string): Promise<void> {
    await prisma.session.updateMany({
      where: { tokenHash },
      data: { isRevoked: true },
    });
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await prisma.session.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
  }

  async updateUserPassword(
    userId: string,
    passwordHash: string,
  ): Promise<User> {
    return prisma.user.update({
      where: { id: userId },
      data: { password: passwordHash },
    });
  }

  async findSessionById(sessionId: string): Promise<Session | null> {
    return prisma.session.findUnique({
      where: { id: sessionId },
    });
  }

  async findAllUserSessions(userId: string): Promise<Session[]> {
    return prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async revokeSessionById(sessionId: string): Promise<void> {
    await prisma.session.update({
      where: { id: sessionId },
      data: { isRevoked: true },
    });
  }

  async revokeOtherUserSessions(
    userId: string,
    currentTokenHash: string,
  ): Promise<void> {
    await prisma.session.updateMany({
      where: {
        userId,
        isRevoked: false,
        AND: [
          { tokenHash: { not: currentTokenHash } },
          {
            OR: [
              { previousTokenHash: null },
              { previousTokenHash: { not: currentTokenHash } },
            ],
          },
        ],
      },
      data: { isRevoked: true },
    });
  }

  async revokeActiveSessionsByDevice(
    userId: string,
    userAgent: string,
  ): Promise<void> {
    await prisma.session.updateMany({
      where: {
        userId,
        userAgent,
        isRevoked: false,
      },
      data: { isRevoked: true },
    });
  }
}
