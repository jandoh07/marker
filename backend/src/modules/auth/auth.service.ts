import { AuthRepository } from './auth.repository.ts';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../../config/env.ts';
import { AppError } from '../../lib/error.ts';
import type { Logger } from 'pino';

export class AuthService {
  private authRepository: AuthRepository;

  constructor(authRepository = new AuthRepository()) {
    this.authRepository = authRepository;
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

    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken,
      rawRefreshToken,
    };
  }
}
