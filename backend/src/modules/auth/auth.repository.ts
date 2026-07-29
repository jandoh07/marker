import type { Session, User } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';

export class AuthRepository {
  async findUserByIdentifier(
    identifier: string,
    institutionId: string,
  ): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        institutionId,
        OR: [{ email: identifier }, { schoolId: identifier }],
      },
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
}
