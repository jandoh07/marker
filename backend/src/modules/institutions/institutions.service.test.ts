import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PassThrough } from 'node:stream';
import { InstitutionsService } from './institutions.service.ts';
import type { InstitutionsRepository } from './institutions.repository.ts';
import type { AuthRepository } from '../auth/auth.repository.ts';
import { CacheService } from '../../lib/cache.ts';
import bcrypt from 'bcrypt';
import * as r2 from '../../lib/r2.ts';

vi.mock('../../lib/r2.ts', () => ({
  uploadToR2: vi.fn(),
  deleteFromR2: vi.fn(),
  extractR2Key: vi.fn(),
}));

vi.mock('../../lib/cache.ts', () => ({
  CacheService: {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
    has: vi.fn(),
  },
}));

vi.mock('bcrypt', () => ({
  default: {
    compare: vi.fn(),
    hash: vi.fn(),
  },
}));

describe('InstitutionsService', () => {
  let mockRepo: Partial<InstitutionsRepository>;
  let mockAuthRepo: Partial<AuthRepository>;
  let service: InstitutionsService;
  const institutionId = 'inst-123';
  const adminUserId = 'user-admin-123';

  beforeEach(() => {
    vi.clearAllMocks();

    mockRepo = {
      findInstitutionById: vi.fn().mockResolvedValue({
        id: institutionId,
        name: 'Northwind Academy',
        subdomain: 'northwind',
        logoUrl: null,
        createdAt: new Date('2026-08-01T00:00:00.000Z'),
        updatedAt: new Date('2026-08-01T00:00:00.000Z'),
      }),
      findInstitutionBySubdomain: vi.fn().mockResolvedValue(null),
      updateInstitutionLogo: vi.fn().mockResolvedValue({
        id: institutionId,
        name: 'Northwind Academy',
        subdomain: 'northwind',
        logoUrl: 'https://storage.marker.edu/logos/inst-123/new-logo.png',
      }),
      updateInstitutionSubdomain: vi.fn().mockResolvedValue({
        id: institutionId,
        name: 'Northwind Academy',
        subdomain: 'northwind-new',
      }),
      updateInstitutionName: vi.fn().mockImplementation((id: string, name: string) => ({
        id,
        name,
        subdomain: 'northwind',
        logoUrl: null,
        createdAt: new Date('2026-08-01T00:00:00.000Z'),
        updatedAt: new Date('2026-08-01T00:00:00.000Z'),
      })),
      revokeAllInstitutionSessions: vi.fn().mockResolvedValue({ count: 5 }),
      getSettings: vi.fn().mockResolvedValue({
        id: 'settings-123',
        institutionId,
        generateSchoolId: true,
        schoolIdPattern: '{yearPrefix}{seq}',
        schoolIdSequence: 42,
        schoolIdZeroPad: 4,
        passwordPattern: 'ChangeMe123!',
        allowUserPasswordChange: false,
      }),
      updateSettings: vi.fn().mockResolvedValue({
        id: 'settings-123',
        institutionId,
        allowUserPasswordChange: true,
      }),
      getInstitutionExportData: vi.fn().mockResolvedValue({
        institution: {
          id: institutionId,
          name: 'Northwind Academy',
          subdomain: 'northwind',
          logoUrl: null,
          createdAt: new Date('2026-08-01T00:00:00.000Z'),
          updatedAt: new Date('2026-08-01T00:00:00.000Z'),
        },
        settings: {
          id: 'settings-123',
          generateSchoolId: true,
          schoolIdPattern: '{yearPrefix}{seq}',
          schoolIdSequence: 42,
          schoolIdZeroPad: 4,
          passwordPattern: 'ChangeMe123!',
          allowUserPasswordChange: false,
        },
        users: [
          {
            id: 'stu-1',
            schoolId: 'STU001',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            role: 'STUDENT',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: 'lec-1',
            schoolId: 'LEC001',
            firstName: 'Prof',
            lastName: 'Smith',
            email: 'prof@example.com',
            role: 'LECTURER',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: 'adm-1',
            schoolId: null,
            firstName: 'Super',
            lastName: 'Admin',
            email: 'admin@example.com',
            role: 'ADMIN',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        terms: [
          {
            id: 'term-1',
            name: 'Fall 2026',
            startDate: new Date('2026-09-01'),
            endDate: new Date('2026-12-15'),
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        courses: [
          {
            id: 'course-1',
            code: 'CS101',
            name: 'Intro to CS',
            description: 'Basics',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        courseOfferings: [
          {
            id: 'off-1',
            course: { code: 'CS101', name: 'Intro to CS' },
            term: { name: 'Fall 2026' },
            lecturerId: 'lec-1',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        enrollments: [
          {
            id: 'enr-1',
            courseOffering: {
              course: { code: 'CS101' },
              term: { name: 'Fall 2026' },
            },
            user: {
              schoolId: 'STU001',
              firstName: 'John',
              lastName: 'Doe',
              email: 'john@example.com',
            },
            createdAt: new Date(),
          },
        ],
        resources: [],
        assignments: [],
        submissions: [],
        quizzes: [],
        quizAttempts: [],
      }),
    };

    mockAuthRepo = {
      findUserById: vi.fn().mockResolvedValue({
        id: adminUserId,
        email: 'admin@northwind.edu',
        password: '$2b$10$hashedAdminPassword',
        role: 'ADMIN',
        institutionId,
      }),
    };

    service = new InstitutionsService(
      mockRepo as InstitutionsRepository,
      mockAuthRepo as AuthRepository,
    );
  });

  describe('getInstitution', () => {
    it('should return institution details', async () => {
      const result = await service.getInstitution(institutionId);
      expect(result).toEqual({
        id: institutionId,
        name: 'Northwind Academy',
        subdomain: 'northwind',
        logoUrl: null,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      expect(mockRepo.findInstitutionById).toHaveBeenCalledWith(institutionId);
    });

    it('should throw 404 when institution is not found', async () => {
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue(null);
      await expect(service.getInstitution('unknown-id')).rejects.toThrow(
        'Institution not found',
      );
    });
  });

  describe('updateName', () => {
    it('should successfully update institution name', async () => {
      const result = await service.updateName(
        institutionId,
        '  Northwind Institute of Technology  ',
      );
      expect(mockRepo.updateInstitutionName).toHaveBeenCalledWith(
        institutionId,
        'Northwind Institute of Technology',
      );
      expect(result.name).toBe('Northwind Institute of Technology');
    });

    it('should throw 404 when institution is not found', async () => {
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue(null);
      await expect(
        service.updateName('unknown-id', 'New Name'),
      ).rejects.toThrow('Institution not found');
    });
  });

  describe('uploadLogo', () => {
    const validFile = {
      buffer: Buffer.from('fake-image-bytes'),
      mimetype: 'image/png',
      size: 1024 * 50, // 50KB
      originalname: 'logo.png',
    } as Express.Multer.File;

    it('should throw 400 if no file provided', async () => {
      await expect(service.uploadLogo(institutionId, undefined)).rejects.toThrow(
        'Logo file is required',
      );
    });

    it('should throw 400 for unsupported mime type', async () => {
      const invalidFile = {
        ...validFile,
        mimetype: 'application/pdf',
      } as Express.Multer.File;

      await expect(
        service.uploadLogo(institutionId, invalidFile),
      ).rejects.toThrow('Invalid file type');
    });

    it('should throw 400 when file size exceeds 2MB', async () => {
      const oversizedFile = {
        ...validFile,
        size: 3 * 1024 * 1024, // 3MB
      } as Express.Multer.File;

      await expect(
        service.uploadLogo(institutionId, oversizedFile),
      ).rejects.toThrow('Logo file size exceeds the 2MB limit');
    });

    it('should throw 404 if institution does not exist', async () => {
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue(null);
      await expect(
        service.uploadLogo('unknown-id', validFile),
      ).rejects.toThrow('Institution not found');
    });

    it('should upload new logo and update database', async () => {
      vi.mocked(r2.uploadToR2).mockResolvedValue(
        'https://storage.marker.edu/logos/inst-123/new-logo.png',
      );

      const result = await service.uploadLogo(institutionId, validFile);

      expect(r2.uploadToR2).toHaveBeenCalledWith(
        expect.stringMatching(/^logos\/inst-123\/.*\.png$/),
        validFile.buffer,
        validFile.mimetype,
      );
      expect(mockRepo.updateInstitutionLogo).toHaveBeenCalledWith(
        institutionId,
        'https://storage.marker.edu/logos/inst-123/new-logo.png',
      );
      expect(result).toEqual({
        logoUrl: 'https://storage.marker.edu/logos/inst-123/new-logo.png',
      });
    });

    it('should clean up previous logo from storage if one exists', async () => {
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue({
        id: institutionId,
        name: 'Northwind Academy',
        subdomain: 'northwind',
        logoUrl: 'https://storage.marker.edu/logos/inst-123/old-logo.png',
      });

      vi.mocked(r2.extractR2Key).mockReturnValue('logos/inst-123/old-logo.png');
      vi.mocked(r2.uploadToR2).mockResolvedValue(
        'https://storage.marker.edu/logos/inst-123/new-logo.png',
      );

      await service.uploadLogo(institutionId, validFile);

      expect(r2.extractR2Key).toHaveBeenCalledWith(
        'https://storage.marker.edu/logos/inst-123/old-logo.png',
      );
      expect(r2.deleteFromR2).toHaveBeenCalledWith(
        'logos/inst-123/old-logo.png',
      );
      expect(mockRepo.updateInstitutionLogo).toHaveBeenCalledWith(
        institutionId,
        'https://storage.marker.edu/logos/inst-123/new-logo.png',
      );
    });
  });

  describe('deleteLogo', () => {
    it('should throw 404 if institution does not exist', async () => {
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue(null);
      await expect(service.deleteLogo('unknown-id')).rejects.toThrow(
        'Institution not found',
      );
    });

    it('should delete existing logo from storage and clear logoUrl in database', async () => {
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue({
        id: institutionId,
        name: 'Northwind Academy',
        subdomain: 'northwind',
        logoUrl: 'https://storage.marker.edu/logos/inst-123/existing-logo.png',
      });

      vi.mocked(r2.extractR2Key).mockReturnValue('logos/inst-123/existing-logo.png');

      const result = await service.deleteLogo(institutionId);

      expect(r2.extractR2Key).toHaveBeenCalledWith(
        'https://storage.marker.edu/logos/inst-123/existing-logo.png',
      );
      expect(r2.deleteFromR2).toHaveBeenCalledWith(
        'logos/inst-123/existing-logo.png',
      );
      expect(mockRepo.updateInstitutionLogo).toHaveBeenCalledWith(
        institutionId,
        null,
      );
      expect(result).toEqual({
        message: 'Institution logo deleted successfully',
      });
    });

    it('should succeed even if no logo is currently set', async () => {
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue({
        id: institutionId,
        name: 'Northwind Academy',
        subdomain: 'northwind',
        logoUrl: null,
      });

      const result = await service.deleteLogo(institutionId);

      expect(r2.deleteFromR2).not.toHaveBeenCalled();
      expect(result).toEqual({
        message: 'Institution logo deleted successfully',
      });
    });
  });

  describe('changeSubdomain', () => {
    it('should throw 400 when new subdomain is reserved', async () => {
      await expect(
        service.changeSubdomain({
          institutionId,
          userId: adminUserId,
          newSubdomain: 'admin',
          currentPassword: 'ValidPassword123!',
        }),
      ).rejects.toThrow('This subdomain is reserved by the system');
    });

    it('should throw 404 when user is not found', async () => {
      mockAuthRepo.findUserById = vi.fn().mockResolvedValue(null);

      await expect(
        service.changeSubdomain({
          institutionId,
          userId: 'non-existent-user',
          newSubdomain: 'new-subdomain',
          currentPassword: 'ValidPassword123!',
        }),
      ).rejects.toThrow('User not found');
    });

    it('should throw 401 when password is incorrect', async () => {
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(
        service.changeSubdomain({
          institutionId,
          userId: adminUserId,
          newSubdomain: 'new-subdomain',
          currentPassword: 'WrongPassword!',
        }),
      ).rejects.toThrow('Current password is incorrect');
    });

    it('should throw 404 when institution is not found', async () => {
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
      mockRepo.findInstitutionById = vi.fn().mockResolvedValue(null);

      await expect(
        service.changeSubdomain({
          institutionId: 'missing-inst',
          userId: adminUserId,
          newSubdomain: 'new-subdomain',
          currentPassword: 'ValidPassword123!',
        }),
      ).rejects.toThrow('Institution not found');
    });

    it('should throw 400 when new subdomain is identical to current subdomain', async () => {
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      await expect(
        service.changeSubdomain({
          institutionId,
          userId: adminUserId,
          newSubdomain: 'northwind',
          currentPassword: 'ValidPassword123!',
        }),
      ).rejects.toThrow(
        'New subdomain must be different from current subdomain',
      );
    });

    it('should throw 409 when new subdomain is already taken', async () => {
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
      mockRepo.findInstitutionBySubdomain = vi.fn().mockResolvedValue({
        id: 'other-inst',
        subdomain: 'taken-subdomain',
      });

      await expect(
        service.changeSubdomain({
          institutionId,
          userId: adminUserId,
          newSubdomain: 'taken-subdomain',
          currentPassword: 'ValidPassword123!',
        }),
      ).rejects.toThrow('This subdomain is already taken');
    });

    it('should successfully update subdomain, invalidate cache, and revoke all sessions', async () => {
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      const result = await service.changeSubdomain({
        institutionId,
        userId: adminUserId,
        newSubdomain: 'northwind-new',
        currentPassword: 'ValidPassword123!',
      });

      expect(mockRepo.updateInstitutionSubdomain).toHaveBeenCalledWith(
        institutionId,
        'northwind-new',
      );
      expect(CacheService.delete).toHaveBeenCalledWith('northwind');
      expect(CacheService.set).toHaveBeenCalledWith(
        'northwind-new',
        institutionId,
      );
      expect(mockRepo.revokeAllInstitutionSessions).toHaveBeenCalledWith(
        institutionId,
      );
      expect(result).toEqual({
        message:
          'Institution subdomain updated successfully. All active sessions have been revoked. Please sign in with the new subdomain.',
        data: {
          oldSubdomain: 'northwind',
          newSubdomain: 'northwind-new',
        },
      });
    });
  });

  describe('settings', () => {
    it('should return settings', async () => {
      const result = await service.getSettings(institutionId);
      expect(result.id).toBe('settings-123');
    });

    it('should throw 404 if settings not found', async () => {
      mockRepo.getSettings = vi.fn().mockResolvedValue(null);
      await expect(service.getSettings(institutionId)).rejects.toThrow(
        'Institution settings not found',
      );
    });

    it('should update settings', async () => {
      const result = await service.updateSettings(institutionId, {
        allowUserPasswordChange: true,
      });
      expect(result.allowUserPasswordChange).toBe(true);
      expect(mockRepo.updateSettings).toHaveBeenCalledWith(institutionId, {
        allowUserPasswordChange: true,
      });
    });
  });

  describe('exportInstitutionData', () => {
    it('should throw 404 when institution is not found', async () => {
      mockRepo.getInstitutionExportData = vi.fn().mockResolvedValue({
        institution: null,
      });

      const mockRes: any = {
        setHeader: vi.fn(),
      };

      await expect(
        service.exportInstitutionData({
          institutionId: 'missing-inst',
          format: 'json',
          res: mockRes,
        }),
      ).rejects.toThrow('Institution not found');
    });

    it('should set headers and stream zip archive for JSON export', async () => {
      const mockRes: any = new PassThrough();
      mockRes.setHeader = vi.fn();

      await service.exportInstitutionData({
        institutionId,
        format: 'json',
        res: mockRes,
      });

      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Content-Type',
        'application/zip',
      );
      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Content-Disposition',
        expect.stringMatching(
          /^attachment; filename="northwind-export-json-.*\.zip"$/,
        ),
      );
    });

    it('should set headers and stream zip archive for CSV export', async () => {
      const mockRes: any = new PassThrough();
      mockRes.setHeader = vi.fn();

      await service.exportInstitutionData({
        institutionId,
        format: 'csv',
        res: mockRes,
      });

      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Content-Type',
        'application/zip',
      );
      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Content-Disposition',
        expect.stringMatching(
          /^attachment; filename="northwind-export-csv-.*\.zip"$/,
        ),
      );
    });
  });
});
