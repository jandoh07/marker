import { describe, it, expect, vi, beforeEach, beforeAll } from 'vitest';
import { AuthService } from './auth.service.ts';
import type { AuthRepository } from './auth.repository.ts';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import type { Logger } from 'pino';

describe('AuthService - Session Management', () => {
  let mockRepo: Partial<AuthRepository>;
  let authService: AuthService;
  const mockLogger = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  } as unknown as Logger;

  const userId = 'user-123';
  const rawRefreshToken = 'valid-refresh-token';
  const currentTokenHash = crypto
    .createHash('sha256')
    .update(rawRefreshToken)
    .digest('hex');

  const now = new Date();
  const futureExpiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const pastExpiry = new Date(now.getTime() - 2 * 60 * 60 * 1000);

  beforeEach(() => {
    mockRepo = {
      findAllUserSessions: vi.fn(),
      findSessionById: vi.fn(),
      revokeSessionById: vi.fn().mockResolvedValue(undefined),
      revokeOtherUserSessions: vi.fn().mockResolvedValue(undefined),
    };
    authService = new AuthService(mockRepo as AuthRepository);
  });

  describe('listSessions', () => {
    it('should categorize active and recent sessions and identify the current session', async () => {
      const mockSessions = [
        {
          id: 'sess-1',
          userId,
          familyId: 'fam-1',
          tokenHash: currentTokenHash,
          previousTokenHash: null,
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          ipAddress: '127.0.0.1',
          expiresAt: futureExpiry,
          isRevoked: false,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'sess-2',
          userId,
          familyId: 'fam-2',
          tokenHash: 'other-hash',
          previousTokenHash: null,
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0)',
          ipAddress: '192.168.1.5',
          expiresAt: futureExpiry,
          isRevoked: false,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'sess-3',
          userId,
          familyId: 'fam-3',
          tokenHash: 'revoked-hash',
          previousTokenHash: null,
          userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
          ipAddress: '10.0.0.1',
          expiresAt: futureExpiry,
          isRevoked: true,
          createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000),
        },
        {
          id: 'sess-4',
          userId,
          familyId: 'fam-4',
          tokenHash: 'expired-hash',
          previousTokenHash: null,
          userAgent: 'Mozilla/5.0 (Linux; Android 13)',
          ipAddress: '10.0.0.2',
          expiresAt: pastExpiry,
          isRevoked: false,
          createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        },
      ];

      (mockRepo.findAllUserSessions as any).mockResolvedValue(mockSessions);

      const result = await authService.listSessions({
        userId,
        rawRefreshToken,
      });

      expect(result.active).toHaveLength(2);
      expect(result.active[0].id).toBe('sess-1');
      expect(result.active[0].isCurrent).toBe(true);
      expect(result.active[1].id).toBe('sess-2');
      expect(result.active[1].isCurrent).toBe(false);

      expect(result.recent).toHaveLength(2);
      expect(result.recent.map((s) => s.id)).toEqual(['sess-3', 'sess-4']);
    });
  });

  describe('revokeSession', () => {
    it('should throw 404 if session is not found', async () => {
      (mockRepo.findSessionById as any).mockResolvedValue(null);

      await expect(
        authService.revokeSession({
          userId,
          sessionId: 'non-existent',
          rawRefreshToken,
          log: mockLogger,
        }),
      ).rejects.toThrow('Session not found.');
    });

    it('should throw 404 if session belongs to another user', async () => {
      (mockRepo.findSessionById as any).mockResolvedValue({
        id: 'sess-other',
        userId: 'different-user',
      });

      await expect(
        authService.revokeSession({
          userId,
          sessionId: 'sess-other',
          rawRefreshToken,
          log: mockLogger,
        }),
      ).rejects.toThrow('Session not found.');
    });

    it('should throw 400 if trying to revoke the current active session', async () => {
      (mockRepo.findSessionById as any).mockResolvedValue({
        id: 'sess-1',
        userId,
        tokenHash: currentTokenHash,
      });

      await expect(
        authService.revokeSession({
          userId,
          sessionId: 'sess-1',
          rawRefreshToken,
          log: mockLogger,
        }),
      ).rejects.toThrow(
        'Cannot revoke current active session. Use logout instead.',
      );
    });

    it('should revoke another session successfully', async () => {
      (mockRepo.findSessionById as any).mockResolvedValue({
        id: 'sess-2',
        userId,
        tokenHash: 'different-token-hash',
      });

      await authService.revokeSession({
        userId,
        sessionId: 'sess-2',
        rawRefreshToken,
        log: mockLogger,
      });

      expect(mockRepo.revokeSessionById).toHaveBeenCalledWith('sess-2');
    });
  });

  describe('revokeOtherSessions', () => {
    it('should throw 400 if rawRefreshToken is missing', async () => {
      await expect(
        authService.revokeOtherSessions({
          userId,
          rawRefreshToken: undefined,
          log: mockLogger,
        }),
      ).rejects.toThrow(
        'Current session cannot be identified. Refresh token missing.',
      );
    });

    it('should revoke all other sessions using current token hash', async () => {
      await authService.revokeOtherSessions({
        userId,
        rawRefreshToken,
        log: mockLogger,
      });

      expect(mockRepo.revokeOtherUserSessions).toHaveBeenCalledWith(
        userId,
        currentTokenHash,
      );
    });
  });

  describe('changePassword', () => {
    let mockAuthRepo: any;
    let mockInstRepo: any;
    let svc: AuthService;
    let hashedPassword: string;

    beforeAll(async () => {
      hashedPassword = await bcrypt.hash('ValidPassword123!', 10);
    });

    beforeEach(() => {
      mockAuthRepo = {
        findUserById: vi.fn(),
        updateUserPassword: vi.fn().mockResolvedValue(undefined),
        revokeAllUserSessions: vi.fn().mockResolvedValue(undefined),
      };
      mockInstRepo = {
        getSettings: vi.fn(),
      };
      svc = new AuthService(mockAuthRepo, mockInstRepo);
    });

    it('should throw 404 if user is not found', async () => {
      mockAuthRepo.findUserById.mockResolvedValue(null);

      await expect(
        svc.changePassword({
          userId: 'missing-user',
          currentPassword: 'any',
          newPassword: 'new',
          log: mockLogger,
        }),
      ).rejects.toThrow('User not found.');
    });

    it('should throw 403 for non-admin when allowUserPasswordChange is false', async () => {
      mockAuthRepo.findUserById.mockResolvedValue({
        id: 'student-1',
        institutionId: 'inst-1',
        role: 'STUDENT',
        password: hashedPassword,
      });
      mockInstRepo.getSettings.mockResolvedValue({
        allowUserPasswordChange: false,
      });

      await expect(
        svc.changePassword({
          userId: 'student-1',
          currentPassword: 'ValidPassword123!',
          newPassword: 'NewPassword123!',
          log: mockLogger,
        }),
      ).rejects.toThrow(
        'Password changes are disabled by your institution. Please contact your administrator.',
      );
    });

    it('should allow non-admin when allowUserPasswordChange is true', async () => {
      mockAuthRepo.findUserById.mockResolvedValue({
        id: 'student-1',
        institutionId: 'inst-1',
        role: 'STUDENT',
        password: hashedPassword,
      });
      mockInstRepo.getSettings.mockResolvedValue({
        allowUserPasswordChange: true,
      });

      await svc.changePassword({
        userId: 'student-1',
        currentPassword: 'ValidPassword123!',
        newPassword: 'NewPassword123!',
        log: mockLogger,
      });

      expect(mockAuthRepo.updateUserPassword).toHaveBeenCalledWith(
        'student-1',
        expect.any(String),
      );
      expect(mockAuthRepo.revokeAllUserSessions).toHaveBeenCalledWith(
        'student-1',
      );
    });

    it('should allow ADMIN even if allowUserPasswordChange is false', async () => {
      mockAuthRepo.findUserById.mockResolvedValue({
        id: 'admin-1',
        institutionId: 'inst-1',
        role: 'ADMIN',
        password: hashedPassword,
      });
      mockInstRepo.getSettings.mockResolvedValue({
        allowUserPasswordChange: false,
      });

      await svc.changePassword({
        userId: 'admin-1',
        currentPassword: 'ValidPassword123!',
        newPassword: 'NewPassword123!',
        log: mockLogger,
      });

      expect(mockAuthRepo.updateUserPassword).toHaveBeenCalledWith(
        'admin-1',
        expect.any(String),
      );
      expect(mockAuthRepo.revokeAllUserSessions).toHaveBeenCalledWith('admin-1');
      expect(mockInstRepo.getSettings).not.toHaveBeenCalled();
    });

    it('should throw 401 when current password is wrong', async () => {
      mockAuthRepo.findUserById.mockResolvedValue({
        id: 'admin-1',
        institutionId: 'inst-1',
        role: 'ADMIN',
        password: hashedPassword,
      });

      await expect(
        svc.changePassword({
          userId: 'admin-1',
          currentPassword: 'WrongPassword!',
          newPassword: 'NewPassword123!',
          log: mockLogger,
        }),
      ).rejects.toThrow('Current password is incorrect.');
    });
  });
});
