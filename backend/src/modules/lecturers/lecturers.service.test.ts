import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LecturersService } from './lecturers.service.ts';
import type { LecturersRepository } from './lecturers.repository.ts';
import { bulkUploadOptionsSchema } from '@marker/shared';
import type { Logger } from 'pino';

type CreatedRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  schoolId?: string | null;
  password?: string;
};

type UpdateRecord = {
  id: string;
  data: Record<string, unknown>;
};

import { institutionsService } from '../institutions/institutions.service.js';
let seq = 1;

vi.mock('../institutions/institutions.service.js', () => ({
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

describe('LecturersService - bulkUpload', () => {
  let mockRepo: Partial<LecturersRepository>;
  let lecturersService: LecturersService;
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
      createMany: vi.fn().mockImplementation((records: Omit<CreatedRecord, 'id'>[]) =>
        Promise.resolve(
          records.map((r, idx) => ({
            id: `created-id-${idx + 1}`,
            ...r,
          })),
        ),
      ),
      updateMany: vi.fn().mockImplementation((updates: UpdateRecord[]) =>
        Promise.resolve(
          updates.map((u) => ({
            id: u.id,
            ...u.data,
          })),
        ),
      ),
    };

    lecturersService = new LecturersService(mockRepo as LecturersRepository);
  });

  it('should successfully parse CSV and create new lecturers with generated school IDs', async () => {
    const csvContent = `firstName,lastName,email
John,Doe,john.doe@example.com
Jane,Smith,jane.smith@example.com`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Pass_{schoolId}',
      overrideDuplicates: false,
    });

    const result = await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(result.errors).toHaveLength(0);
    expect(result.duplicates).toHaveLength(0);
    expect(result.created).toHaveLength(2);

    expect(mockRepo.createMany).toHaveBeenCalledTimes(1);
    const createManyMock = vi.mocked(mockRepo.createMany);
    const createdRecords = createManyMock?.mock.calls[0][0];

    const currentYearPrefix = new Date().getFullYear().toString().slice(-2);
    expect(createdRecords?.[0].schoolId).toBe(`${currentYearPrefix}0001`);
    expect(createdRecords?.[1].schoolId).toBe(`${currentYearPrefix}0002`);
    expect(createdRecords?.[0].email).toBe('john.doe@example.com');
  });

  it('should capture row validation errors for invalid rows and process valid ones', async () => {
    const csvContent = `firstName,lastName,email
John,Doe,invalid-email-address
Jane,Smith,jane.smith@example.com`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Pass_{schoolId}',
      overrideDuplicates: false,
    });

    const result = await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].row).toBe(1);
    expect(result.errors[0].messages[0]).toContain('email');
    expect(result.created).toHaveLength(1);
  });

  it('should report duplicates when overrideDuplicates is false', async () => {
    vi.mocked(mockRepo.findExistingByEmailsOrSchoolIds)?.mockResolvedValueOnce([
      {
        id: 'existing-id-1',
        email: 'john.doe@example.com',
        schoolId: '260001',
        firstName: 'John',
        lastName: 'Doe',
      },
    ]);

    const csvContent = `firstName,lastName,email,schoolId
John,Doe,john.doe@example.com,260001`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Pass_{schoolId}',
      overrideDuplicates: false,
    });

    const result = await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(result.created).toHaveLength(0);
    expect(result.duplicates).toHaveLength(1);
    expect(result.duplicates[0].existingId).toBe('existing-id-1');
    expect(result.duplicates[0].reason).toContain('john.doe@example.com');
    expect(mockRepo.createMany).not.toHaveBeenCalled();
  });

  it('should update existing records when overrideDuplicates is true', async () => {
    vi.mocked(mockRepo.findExistingByEmailsOrSchoolIds)?.mockResolvedValueOnce([
      {
        id: 'existing-id-1',
        email: 'john.doe@example.com',
        schoolId: '260001',
        firstName: 'John',
        lastName: 'Doe',
      },
    ]);

    const csvContent = `firstName,lastName,email,schoolId
John,Updated,john.doe@example.com,260001`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Pass_{schoolId}',
      overrideDuplicates: true,
    });

    const result = await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(result.duplicates).toHaveLength(0);
    expect(result.created).toHaveLength(1);
    expect(mockRepo.updateMany).toHaveBeenCalledTimes(1);
    expect(mockRepo.updateMany).toHaveBeenCalledWith([
      {
        id: 'existing-id-1',
        data: {
          firstName: 'John',
          lastName: 'Updated',
          email: 'john.doe@example.com',
          schoolId: '260001',
        },
      },
    ]);
  });

  it('should correctly handle case-insensitive email matching for duplicates', async () => {
    vi.mocked(mockRepo.findExistingByEmailsOrSchoolIds)?.mockResolvedValueOnce([
      {
        id: 'existing-id-1',
        email: 'john.doe@example.com',
        schoolId: '260001',
        firstName: 'John',
        lastName: 'Doe',
      },
    ]);

    const csvContent = `firstName,lastName,email,schoolId
John,Doe,JOHN.DOE@EXAMPLE.COM,260001`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Pass_{schoolId}',
      overrideDuplicates: false,
    });

    const result = await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(result.duplicates).toHaveLength(1);
    expect(result.duplicates[0].existingId).toBe('existing-id-1');
  });

  it('should interpolate password pattern templates with user tokens', async () => {
    const csvContent = `firstName,lastName,email,schoolId
Alice,Walker,alice@example.com,269999`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Welcome_{firstName}_{schoolId}_{index}',
      overrideDuplicates: false,
    });

    await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    expect(mockRepo.createMany).toHaveBeenCalledTimes(1);
    const createManyMock = vi.mocked(mockRepo.createMany);
    const createdRecords = createManyMock?.mock.calls[0][0];
    expect(createdRecords?.[0].password).toBeDefined();
    expect(typeof createdRecords?.[0].password).toBe('string');
  });

  it('should support custom schoolIdPattern formatting', async () => {
    const csvContent = `firstName,lastName,email
John,Doe,john.doe@example.com`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      generateSchoolId: true,
      schoolIdPattern: 'LEC-{yearPrefix}-{seq}',
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Pass1234!',
      overrideDuplicates: false,
    });

    vi.mocked(institutionsService.getSettings).mockResolvedValueOnce({
      id: '1',
      institutionId: institutionId,
      createdAt: new Date(),
      updatedAt: new Date(),
      generateSchoolId: true,
      schoolIdPattern: 'LEC-{yearPrefix}-{seq}',
      schoolIdSequence: 1,
      schoolIdZeroPad: 4,
      passwordPattern: 'Pass1234!',
      allowUserPasswordChange: false,
    });


    await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    const createManyMock = vi.mocked(mockRepo.createMany);
    const createdRecords = createManyMock?.mock.calls[0][0];
    const currentYearPrefix = new Date().getFullYear().toString().slice(-2);
    expect(createdRecords?.[0].schoolId).toBe(`LEC-${currentYearPrefix}-0001`);
  });

  it('should leave schoolId null if generateSchoolId is false and passwordPattern does not require schoolId', async () => {
    const csvContent = `firstName,lastName,email
John,Doe,john.doe@example.com`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      generateSchoolId: false,
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'Pass_{index}',
      overrideDuplicates: false,
    });

    vi.mocked(institutionsService.getSettings).mockResolvedValueOnce({
      id: '1',
      institutionId: institutionId,
      createdAt: new Date(),
      updatedAt: new Date(),
      generateSchoolId: false,
      schoolIdPattern: '{yearPrefix}{seq}',
      schoolIdSequence: 1,
      schoolIdZeroPad: 4,
      passwordPattern: 'Pass_{index}',
      allowUserPasswordChange: false,
    });


    await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    const createManyMock = vi.mocked(mockRepo.createMany);
    const createdRecords = createManyMock?.mock.calls[0][0];
    expect(createdRecords?.[0].schoolId).toBeNull();
  });

  it('should use explicit password from CSV if provided instead of passwordPattern', async () => {
    const csvContent = `firstName,lastName,email,password
John,Doe,john.doe@example.com,ExplicitPass123!`;

    const csvBuffer = Buffer.from(csvContent);
    const options = bulkUploadOptionsSchema.parse({
      generateSchoolId: true,
      startNumber: 1,
      zeroPad: 4,
      passwordPattern: 'PatternPass_{index}',
      overrideDuplicates: false,
    });

    await lecturersService.bulkUpload(
      csvBuffer,
      options,
      institutionId,
      mockLogger,
    );

    const createManyMock = vi.mocked(mockRepo.createMany);
    const createdRecords = createManyMock?.mock.calls[0][0];
    expect(createdRecords).toHaveLength(1);
    expect(createdRecords?.[0].password).toBeDefined();
  });
});
