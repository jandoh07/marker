import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UsersService } from './users.service.ts';
import type { UsersRepository } from './users.repository.ts';
import { bulkUploadOptionsSchema } from '@marker/shared';
import type { Logger } from 'pino';

type CreatedRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  schoolId?: string | null;
  password?: string;
  role?: string;
};

let seq = 1;

vi.mock('../institutions/institutions.service.ts', () => ({
  institutionsService: {
    getSettings: vi.fn().mockResolvedValue({
      generateSchoolId: true,
      schoolIdPattern: '{yearPrefix}{seq}',
      schoolIdSequence: 1,
      schoolIdZeroPad: 4,
      passwordPattern: 'ChangeMe123!',
    }),
    incrementSchoolIdSequence: vi.fn().mockImplementation(() => {
      return Promise.resolve({ schoolIdSequence: seq++ });
    }),
    resolvePasswordPattern: vi.fn().mockResolvedValue('ChangeMe123!'),
  },
}));

describe('UsersService - Shared Logic', () => {
  let mockRepo: Partial<UsersRepository>;
  let usersService: UsersService;
  const mockLogger = {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  } as unknown as Logger;

  const institutionId = 'inst-123';

  beforeEach(() => {
    seq = 1;
    mockRepo = {
      findExistingByEmailsOrSchoolIds: vi.fn().mockResolvedValue([]),
      createMany: vi
        .fn()
        .mockImplementation((records: Omit<CreatedRecord, 'id'>[]) =>
          Promise.resolve(
            records.map((r, idx) => ({
              id: `created-id-${idx + 1}`,
              ...r,
            })),
          ),
        ),
      updateMany: vi
        .fn()
        .mockImplementation(
          (updates: { id: string; data: Record<string, unknown> }[]) =>
            Promise.resolve(
              updates.map((u) => ({
                id: u.id,
                ...u.data,
              })),
            ),
        ),
      findAllByInstitution: vi.fn().mockResolvedValue({
        users: [],
        total: 0,
        page: 1,
        limit: 10,
      }),
      findById: vi.fn().mockResolvedValue(null),
      create: vi
        .fn()
        .mockImplementation((data) =>
          Promise.resolve({ id: 'user-1', ...data }),
        ),
      update: vi
        .fn()
        .mockImplementation((id, _instId, data) =>
          Promise.resolve({ id, ...data }),
        ),
      delete: vi.fn().mockResolvedValue({ id: 'user-1' }),
      revokeAllUserSessions: vi.fn().mockResolvedValue(undefined),
    };

    usersService = new UsersService(mockRepo as UsersRepository);
    vi.clearAllMocks();
  });

  it('should list users for any given role with optional search query', async () => {
    await usersService.list('STUDENT', institutionId, { page: 1, limit: 10 }, 'john');
    expect(mockRepo.findAllByInstitution).toHaveBeenCalledWith(
      institutionId,
      'STUDENT',
      { page: 1, limit: 10 },
      'john',
    );
  });

  it('should process bulk upload for LECTURER role', async () => {
    const csvContent =
      'firstName,lastName,email\nAlice,Smith,alice@example.com\nBob,Jones,bob@example.com';
    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({});

    const result = await usersService.bulkUpload(
      'LECTURER',
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(result.created).toHaveLength(2);
    expect(result.duplicates).toHaveLength(0);
    expect(result.errors).toHaveLength(0);
    expect(mockRepo.createMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          firstName: 'Alice',
          lastName: 'Smith',
          email: 'alice@example.com',
          role: 'LECTURER',
        }),
        expect.objectContaining({
          firstName: 'Bob',
          lastName: 'Jones',
          email: 'bob@example.com',
          role: 'LECTURER',
        }),
      ]),
    );
  });

  it('should process bulk upload for STUDENT role', async () => {
    const csvContent =
      'firstName,lastName,email\nCharlie,Brown,charlie@example.com';
    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({});

    const result = await usersService.bulkUpload(
      'STUDENT',
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(result.created).toHaveLength(1);
    expect(mockRepo.createMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          firstName: 'Charlie',
          lastName: 'Brown',
          email: 'charlie@example.com',
          role: 'STUDENT',
          schoolId: `${new Date().getFullYear().toString().slice(-2)}0001`,
        }),
      ]),
    );
  });

  it('should use zeroPad from institutionSettings when not overridden in options', async () => {
    const csvContent = 'firstName,lastName,email\nDavid,Miller,david@example.com';
    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({});

    const result = await usersService.bulkUpload(
      'STUDENT',
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    const yearPrefix = new Date().getFullYear().toString().slice(-2);
    expect(result.created).toHaveLength(1);
    expect(mockRepo.createMany).toHaveBeenCalledWith([
      expect.objectContaining({
        firstName: 'David',
        lastName: 'Miller',
        email: 'david@example.com',
        schoolId: `${yearPrefix}0001`,
      }),
    ]);
  });

  it('should revoke all user sessions when updating password', async () => {
    mockRepo.findById = vi.fn().mockResolvedValue({
      id: 'user-1',
      institutionId,
      firstName: 'Alice',
      lastName: 'Smith',
      role: 'STUDENT',
    });

    await usersService.update(
      'user-1',
      institutionId,
      { password: 'NewPassword123!' },
      'STUDENT',
    );

    expect(mockRepo.revokeAllUserSessions).toHaveBeenCalledWith('user-1');
  });
});

