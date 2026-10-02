import { UsersRepository, usersRepository as defaultUsersRepo } from './users.repository.ts';
import { AppError } from '../../lib/error.ts';
import { parse } from 'csv-parse/sync';
import bcrypt from 'bcrypt';
import {
  createUserSchema,
  type BulkUploadOptions,
  type BulkUploadResult,
  type UserResponse,
} from '@marker/shared';
import type { Logger } from 'pino';
import { institutionsService } from '../institutions/institutions.service.js';
import type { Role } from '../../generated/prisma/client.ts';

export type UserRow = {
  firstName: string;
  lastName: string;
  email?: string | null;
  schoolId?: string | null;
  password?: string | null;
};

export class UsersService {
  private usersRepository: UsersRepository;

  constructor(usersRepository: UsersRepository = defaultUsersRepo) {
    this.usersRepository = usersRepository;
  }

  async list(
    role: Role,
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    return this.usersRepository.findAllByInstitution(
      institutionId,
      role,
      pagination,
      search,
    );
  }

  async getById(id: string, institutionId: string, role?: Role) {
    const user = await this.usersRepository.findById(id, institutionId, role);
    if (!user) {
      const entityName = role ? role.charAt(0) + role.slice(1).toLowerCase() : 'User';
      throw new AppError(404, `${entityName} not found.`);
    }
    return user;
  }

  async create(
    role: Role,
    data: {
      firstName: string;
      lastName: string;
      email?: string | null;
      schoolId?: string | null;
      password?: string | null;
    },
    institutionId: string,
  ) {
    const settings = await institutionsService.getSettings(institutionId);

    let finalSchoolId = data.schoolId;
    if (!finalSchoolId && settings.generateSchoolId) {
      const yearPrefix = new Date().getFullYear().toString().slice(-2);
      const seq =
        await institutionsService.incrementSchoolIdSequence(institutionId);
      const seqStr =
        settings.schoolIdZeroPad > 0
          ? seq.schoolIdSequence.toString().padStart(settings.schoolIdZeroPad, '0')
          : seq.schoolIdSequence.toString();

      finalSchoolId = settings.schoolIdPattern
        .replace(/\{yearPrefix\}/g, yearPrefix)
        .replace(/\{year\}/g, new Date().getFullYear().toString())
        .replace(/\{seq\}/g, seqStr);
    }

    const passwordRequiresSchoolId =
      settings.passwordPattern.includes('{schoolId}');
    if (!finalSchoolId && passwordRequiresSchoolId) {
      throw new AppError(
        400,
        'Cannot generate password: password pattern requires a school ID but none was provided or generated.',
      );
    }

    let rawPassword = data.password;
    if (!rawPassword) {
      rawPassword = await institutionsService.resolvePasswordPattern(
        settings.passwordPattern,
        { ...data, schoolId: finalSchoolId },
        1,
      );
    }

    const passwordHash = await bcrypt.hash(rawPassword, 10);

    if (data.email) {
      const existing = await this.usersRepository.findExistingByEmailsOrSchoolIds(
        [data.email],
        [],
        institutionId,
      );
      if (existing.length > 0) {
        throw new AppError(409, 'A user with this email already exists.');
      }
    }

    if (finalSchoolId) {
      const existing = await this.usersRepository.findExistingByEmailsOrSchoolIds(
        [],
        [finalSchoolId],
        institutionId,
      );
      if (existing.length > 0) {
        throw new AppError(409, 'A user with this school ID already exists.');
      }
    }

    return this.usersRepository.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email || null,
      schoolId: finalSchoolId || null,
      password: passwordHash,
      role,
      institutionId,
    });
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
    const existing = await this.usersRepository.findById(id, institutionId, role);
    if (!existing) {
      const entityName = role ? role.charAt(0) + role.slice(1).toLowerCase() : 'User';
      throw new AppError(404, `${entityName} not found.`);
    }

    if (data.email && data.email !== existing.email) {
      const duplicate =
        await this.usersRepository.findExistingByEmailsOrSchoolIds(
          [data.email],
          [],
          institutionId,
        );
      if (duplicate.some((d) => d.id !== id)) {
        throw new AppError(409, 'A user with this email already exists.');
      }
    }

    if (data.schoolId && data.schoolId !== existing.schoolId) {
      const duplicate =
        await this.usersRepository.findExistingByEmailsOrSchoolIds(
          [],
          [data.schoolId],
          institutionId,
        );
      if (duplicate.some((d) => d.id !== id)) {
        throw new AppError(409, 'A user with this school ID already exists.');
      }
    }

    let passwordHash = undefined;
    if (data.password) {
      passwordHash = await bcrypt.hash(data.password, 10);
      await this.usersRepository.revokeAllUserSessions(id);
    }

    return this.usersRepository.update(
      id,
      institutionId,
      {
        ...data,
        ...(passwordHash ? { password: passwordHash } : {}),
      },
      role,
    );
  }

  async delete(id: string, institutionId: string, role?: Role) {
    const existing = await this.usersRepository.findById(id, institutionId, role);
    if (!existing) {
      const entityName = role ? role.charAt(0) + role.slice(1).toLowerCase() : 'User';
      throw new AppError(404, `${entityName} not found.`);
    }
    return this.usersRepository.delete(id);
  }

  async bulkUpload(
    role: Role,
    csvBuffer: Buffer,
    options: BulkUploadOptions,
    institutionId: string,
    log: Logger,
  ): Promise<BulkUploadResult> {
    let records: Record<string, string>[];
    try {
      records = parse(csvBuffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch {
      throw new AppError(400, 'Invalid CSV file format.');
    }

    if (!records || records.length === 0) {
      throw new AppError(400, 'CSV file is empty.');
    }

    const institutionSettings =
      await institutionsService.getSettings(institutionId);
    const settings = {
      generateSchoolId:
        options.generateSchoolId ?? institutionSettings.generateSchoolId,
      schoolIdPattern:
        options.schoolIdPattern ?? institutionSettings.schoolIdPattern,
      schoolIdZeroPad: options.zeroPad ?? institutionSettings.schoolIdZeroPad,
      passwordPattern:
        options.passwordPattern ?? institutionSettings.passwordPattern,
    };

    const yearPrefix = new Date().getFullYear().toString().slice(-2);

    const created: UserResponse[] = [];
    const duplicates: {
      row: number;
      data: {
        firstName: string;
        lastName: string;
        email?: string | null;
        schoolId?: string | null;
      };
      reason: string;
      existingId?: string;
    }[] = [];

    const errors: {
      row: number;
      data: Record<string, unknown>;
      messages: string[];
    }[] = [];

    const validRows: { index: number; data: UserRow }[] = [];
    const passwordPattern = settings.passwordPattern;
    const passwordRequiresSchoolId = passwordPattern.includes('{schoolId}');
    const shouldGenerateSchoolId =
      settings.generateSchoolId || passwordRequiresSchoolId;

    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const rowNum = i + 1;

      const rawPassword = raw.password || raw.Password || null;
      const rowData: UserRow = {
        firstName:
          raw.firstName ||
          raw.firstname ||
          raw.first_name ||
          raw.FirstName ||
          '',
        lastName:
          raw.lastName || raw.lastname || raw.last_name || raw.LastName || '',
        email: raw.email || raw.Email || null,
        schoolId:
          raw.schoolId || raw.schoolid || raw.school_id || raw.SchoolId || null,
        password: rawPassword,
      };

      const validation = createUserSchema.safeParse({
        ...rowData,
        password: rowData.password || 'placeholder_for_schema_validation',
      });
      if (!validation.success) {
        errors.push({
          row: rowNum,
          data: raw,
          messages: validation.error.issues.map(
            (issue) => `${issue.path.join('.')}: ${issue.message}`,
          ),
        });
        continue;
      }

      if (!rowData.schoolId && shouldGenerateSchoolId) {
        const seqObj =
          await institutionsService.incrementSchoolIdSequence(institutionId);
        const seqNum = seqObj.schoolIdSequence;
        const seq =
          settings.schoolIdZeroPad > 0
            ? seqNum.toString().padStart(settings.schoolIdZeroPad, '0')
            : seqNum.toString();

        const pattern = settings.schoolIdPattern;
        rowData.schoolId = pattern
          .replace(/\{yearPrefix\}/g, yearPrefix)
          .replace(/\{year\}/g, new Date().getFullYear().toString())
          .replace(/\{seq\}/g, seq);
      }

      validRows.push({ index: rowNum, data: rowData });
    }

    const emails = validRows
      .map((r) => r.data.email)
      .filter((e): e is string => !!e);
    const schoolIds = validRows
      .map((r) => r.data.schoolId)
      .filter((s): s is string => !!s);

    const existingRecords =
      await this.usersRepository.findExistingByEmailsOrSchoolIds(
        emails,
        schoolIds,
        institutionId,
      );

    const existingEmailMap = new Map(
      existingRecords
        .filter((r) => r.email)
        .map((r) => [r.email!.toLowerCase(), r]),
    );
    const existingSchoolIdMap = new Map(
      existingRecords.filter((r) => r.schoolId).map((r) => [r.schoolId!, r]),
    );

    const toCreate: UserRow[] = [];
    const toUpdate: { id: string; data: UserRow }[] = [];

    for (const { index, data } of validRows) {
      const emailMatch = data.email
        ? existingEmailMap.get(data.email.toLowerCase())
        : undefined;
      const schoolIdMatch = data.schoolId
        ? existingSchoolIdMap.get(data.schoolId)
        : undefined;
      const match = emailMatch || schoolIdMatch;

      if (match) {
        const reason = emailMatch
          ? `Email "${data.email}" already exists`
          : `School ID "${data.schoolId}" already exists`;

        if (options.overrideDuplicates) {
          toUpdate.push({ id: match.id, data });
        } else {
          duplicates.push({
            row: index,
            data,
            reason,
            existingId: match.id,
          });
        }
      } else {
        toCreate.push(data);
      }
    }

    const formatUserResponse = (record: {
      id: string;
      email: string | null;
      schoolId: string | null;
      firstName: string;
      lastName: string;
      role: Role;
      institutionId: string;
      createdAt: Date | string;
      updatedAt: Date | string;
    }): UserResponse => ({
      id: record.id,
      email: record.email,
      schoolId: record.schoolId,
      firstName: record.firstName,
      lastName: record.lastName,
      role: (record.role === 'ADMIN' ? 'LECTURER' : record.role) as 'STUDENT' | 'LECTURER',
      institutionId: record.institutionId,
      createdAt:
        record.createdAt instanceof Date
          ? record.createdAt.toISOString()
          : String(record.createdAt),
      updatedAt:
        record.updatedAt instanceof Date
          ? record.updatedAt.toISOString()
          : String(record.updatedAt),
    });

    if (toCreate.length > 0) {
      const createRecords = await Promise.all(
        toCreate.map(async (data, index) => {
          const password = data.password
            ? data.password
            : await institutionsService.resolvePasswordPattern(
                settings.passwordPattern,
                data,
                index + 1,
              );
          const passwordHash = await bcrypt.hash(password, 10);

          return {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email || null,
            schoolId: data.schoolId || null,
            password: passwordHash,
            role,
            institutionId,
          };
        }),
      );

      const createdRecords =
        await this.usersRepository.createMany(createRecords);
      created.push(...createdRecords.map(formatUserResponse));
    }

    if (toUpdate.length > 0) {
      const updates = toUpdate.map(({ id, data }) => ({
        id,
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          ...(data.email !== undefined ? { email: data.email || null } : {}),
          ...(data.schoolId !== undefined
            ? { schoolId: data.schoolId || null }
            : {}),
        },
      }));
      const updatedRecords = await this.usersRepository.updateMany(updates);
      created.push(...updatedRecords.map(formatUserResponse));
    }

    log.info(
      {
        institutionId,
        role,
        created: created.length,
        duplicates: duplicates.length,
        errors: errors.length,
        overrides: toUpdate.length,
      },
      `Bulk ${role.toLowerCase()} upload completed`,
    );

    return { created, duplicates, errors };
  }
}

export const usersService = new UsersService();

