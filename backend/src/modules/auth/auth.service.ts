import { AuthRepository } from './auth.repository.ts';
import { InstitutionsRepository } from '../institutions/institutions.repository.ts';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../../config/env.ts';
import { AppError } from '../../lib/error.ts';
import type { Logger } from 'pino';
import type { SessionItem } from '@marker/shared';

export class AuthService {
  private authRepository: AuthRepository;
  private institutionsRepository: InstitutionsRepository;

  constructor(
    authRepository = new AuthRepository(),
    institutionsRepository = new InstitutionsRepository(),
  ) {
    this.authRepository = authRepository;
    this.institutionsRepository = institutionsRepository;
  }

  async login(params: {
    identifier: string;
    password: string;
    institutionId: string;
    userAgent: string;
    ipAddress: string;
    log: Logger;
  }) {
    const { identifier, password, institutionId, userAgent, ipAddress, log } =
      params;

    const user = await this.authRepository.findUserByIdentifier(
      identifier,
      institutionId,
    );

    if (!user) {
      const DUMMY_HASH = '$2b$10$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ';
      await bcrypt.compare(password, DUMMY_HASH);
      log.warn(
        { identifier, institutionId },
        'login attempt failed: user not found',
      );
      throw new AppError(401, 'Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      log.warn(
        { userId: user.id, institutionId },
        'login attempt failed: invalid password',
      );
      throw new AppError(401, 'Invalid credentials');
    }

    const accessToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        institutionId: user.institutionId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        schoolId: user.schoolId,
        institutionName: user.institution.name,
        institutionLogo: (user.institution as any).logoUrl || '',
      },
      env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' },
    );

    const rawRefreshToken = crypto.randomBytes(40).toString('hex');
    const refreshTokenHash = crypto
      .createHash('sha256')
      .update(rawRefreshToken)
      .digest('hex');

    const familyId = `fam_${uuidv4()}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.authRepository.createSession({
      userId: user.id,
      familyId,
      tokenHash: refreshTokenHash,
      userAgent,
      ipAddress,
      expiresAt,
    });

    const {
      password: _,
      institution,
      ...userWithoutPasswordAndInstitution
    } = user;

    return {
      user: userWithoutPasswordAndInstitution,
      accessToken,
      rawRefreshToken,
      institution: user.institution,
    };
  }

  async register(params: {
    institutionName: string;
    subdomain: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    userAgent: string;
    ipAddress: string;
    log: Logger;
  }) {
    const {
      institutionName,
      subdomain,
      firstName,
      lastName,
      email,
      password,
      userAgent,
      ipAddress,
      log,
    } = params;

    const existingInstitution =
      await this.authRepository.findInstitutionBySubdomain(subdomain);
    if (existingInstitution) {
      log.warn({ subdomain }, 'Registration attempt failed: subdomain taken');
      throw new AppError(409, 'This subdomain is already registered.');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const { institution, adminUser } =
      await this.authRepository.createInstitutionWithAdmin({
        institutionName,
        subdomain,
        firstName,
        lastName,
        email,
        passwordHash,
      });

    log.info(
      { institutionId: institution.id, adminId: adminUser.id },
      'New institution and admin account registered',
    );

    const rawRefreshToken = crypto.randomBytes(40).toString('hex');
    const refreshTokenHash = crypto
      .createHash('sha256')
      .update(rawRefreshToken)
      .digest('hex');

    const familyId = `fam_${uuidv4()}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.authRepository.createSession({
      userId: adminUser.id,
      familyId,
      tokenHash: refreshTokenHash,
      userAgent,
      ipAddress,
      expiresAt,
    });

    const { password: _, ...userWithoutPassword } = adminUser;

    return {
      user: userWithoutPassword,
      rawRefreshToken,
      institution,
    };
  }

  async refreshToken(params: {
    rawRefreshToken: string;
    userAgent: string;
    ipAddress: string;
    log: Logger;
    institutionId: string;
  }) {
    const { rawRefreshToken, log, institutionId } = params;

    const incomingTokenHash = crypto
      .createHash('sha256')
      .update(rawRefreshToken)
      .digest('hex');

    const session =
      await this.authRepository.findSessionByTokenHash(incomingTokenHash);

    if (!session) {
      log.warn('Refresh attempt failed: session not found');
      throw new AppError(401, 'Invalid refresh token.');
    }

    if (session.user.institutionId !== institutionId) {
      log.warn(
        { sessionId: session.id, userId: session.userId },
        'Refresh attempt failed: institution mismatch',
      );
      throw new AppError(403, 'You do not have access to this institution.');
    }

    const isReuseAttempt = session.previousTokenHash === incomingTokenHash;
    const isExpired = new Date() > new Date(session.expiresAt);

    if (isReuseAttempt || session.isRevoked) {
      log.warn(
        { familyId: session.familyId, userId: session.userId },
        'SECURITY ALERT: Refresh token reuse detected! Revoking token family.',
      );

      await this.authRepository.revokeSessionFamily(session.familyId);
      throw new AppError(
        401,
        'Security alert: Session revoked due to token reuse. Please log in again.',
      );
    }

    if (isExpired) {
      log.info({ sessionId: session.id }, 'Refresh attempt on expired session');
      throw new AppError(401, 'Session expired. Please log in again.');
    }

    const newRawRefreshToken = crypto.randomBytes(40).toString('hex');
    const newTokenHash = crypto
      .createHash('sha256')
      .update(newRawRefreshToken)
      .digest('hex');

    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.authRepository.rotateSession({
      sessionId: session.id,
      newTokenHash,
      previousTokenHash: session.tokenHash,
      expiresAt: newExpiresAt,
    });

    const accessToken = jwt.sign(
      {
        userId: session.user.id,
        role: session.user.role,
        institutionId: session.user.institutionId,
        firstName: session.user.firstName,
        lastName: session.user.lastName,
        email: session.user.email,
        schoolId: session.user.schoolId,
        institutionName: session.user.institution.name,
        institutionLogo: session.user.institution.logoUrl || '',
      },
      env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' },
    );

    return {
      accessToken,
      rawRefreshToken: newRawRefreshToken,
      role: session.user.role,
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new AppError(404, 'User not found.');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async logout(params: { rawRefreshToken?: string; log: Logger }) {
    const { rawRefreshToken, log } = params;

    if (rawRefreshToken) {
      const tokenHash = crypto
        .createHash('sha256')
        .update(rawRefreshToken)
        .digest('hex');

      await this.authRepository.revokeSessionByTokenHash(tokenHash);
      log.info('User session revoked successfully');
    }
  }

  async changePassword(params: {
    userId: string;
    currentPassword: string;
    newPassword: string;
    log: Logger;
  }) {
    const { userId, currentPassword, newPassword, log } = params;

    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new AppError(404, 'User not found.');
    }

    if (user.role !== 'ADMIN') {
      const settings = await this.institutionsRepository.getSettings(
        user.institutionId,
      );
      if (!settings?.allowUserPasswordChange) {
        log.warn(
          { userId, institutionId: user.institutionId, role: user.role },
          'Password change rejected: disabled by institution settings',
        );
        throw new AppError(
          403,
          'Password changes are disabled by your institution. Please contact your administrator.',
        );
      }
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isPasswordValid) {
      log.warn({ userId }, 'Password change failed: invalid current password');
      throw new AppError(401, 'Current password is incorrect.');
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    await this.authRepository.updateUserPassword(userId, newPasswordHash);
    await this.authRepository.revokeAllUserSessions(userId);

    log.info({ userId }, 'Password updated and all active sessions revoked');
  }

  async listSessions(params: { userId: string; rawRefreshToken?: string }) {
    const { userId, rawRefreshToken } = params;

    const sessions = await this.authRepository.findAllUserSessions(userId);

    let currentTokenHash: string | undefined = undefined;
    if (rawRefreshToken) {
      currentTokenHash = crypto
        .createHash('sha256')
        .update(rawRefreshToken)
        .digest('hex');
    }

    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const active: SessionItem[] = [];
    const recent: SessionItem[] = [];

    for (const s of sessions) {
      const isCurrent = Boolean(
        currentTokenHash &&
        (s.tokenHash === currentTokenHash ||
          s.previousTokenHash === currentTokenHash),
      );

      const item: SessionItem = {
        id: s.id,
        userAgent: s.userAgent,
        ipAddress: s.ipAddress,
        createdAt: s.createdAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
        isRevoked: s.isRevoked,
        isCurrent,
      };

      const isActive = !s.isRevoked && s.expiresAt > now;
      if (isActive) {
        active.push(item);
      } else if (
        s.updatedAt >= twentyFourHoursAgo ||
        s.createdAt >= twentyFourHoursAgo
      ) {
        recent.push(item);
      }
    }

    return { active, recent };
  }

  async revokeSession(params: {
    userId: string;
    sessionId: string;
    rawRefreshToken?: string;
    log: Logger;
  }) {
    const { userId, sessionId, rawRefreshToken, log } = params;

    const session = await this.authRepository.findSessionById(sessionId);
    if (!session || session.userId !== userId) {
      throw new AppError(404, 'Session not found.');
    }

    if (rawRefreshToken) {
      const currentTokenHash = crypto
        .createHash('sha256')
        .update(rawRefreshToken)
        .digest('hex');

      if (
        session.tokenHash === currentTokenHash ||
        session.previousTokenHash === currentTokenHash
      ) {
        throw new AppError(
          400,
          'Cannot revoke current active session. Use logout instead.',
        );
      }
    }

    await this.authRepository.revokeSessionById(sessionId);
    log.info({ userId, sessionId }, 'User session revoked successfully');
  }

  async revokeOtherSessions(params: {
    userId: string;
    rawRefreshToken?: string;
    log: Logger;
  }) {
    const { userId, rawRefreshToken, log } = params;

    if (!rawRefreshToken) {
      throw new AppError(
        400,
        'Current session cannot be identified. Refresh token missing.',
      );
    }

    const currentTokenHash = crypto
      .createHash('sha256')
      .update(rawRefreshToken)
      .digest('hex');

    await this.authRepository.revokeOtherUserSessions(userId, currentTokenHash);
    log.info({ userId }, 'All other user sessions revoked successfully');
  }
}
