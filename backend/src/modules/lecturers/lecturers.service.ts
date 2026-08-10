import { LecturersRepository } from './lecturers.repository.ts';
import { AppError } from '../../lib/error.ts';
import { parse } from 'csv-parse/sync';
import bcrypt from 'bcrypt';
import { createLecturerSchema } from '@marker/shared';
import type { Logger } from 'pino';

type LecturerRow = {
  firstName: string;
  lastName: string;
  email?: string | null;
  schoolId?: string | null;
  password?: string | null;
};

type BulkUploadOptions = {
  generateSchoolId?: boolean;
  schoolIdPattern?: string;
  startNumber: number;
  zeroPad: number;
  passwordPattern: string;
  overrideDuplicates: boolean;
};

export class LecturersService {
  private lecturersRepository: LecturersRepository;

  constructor(lecturersRepository = new LecturersRepository()) {
    this.lecturersRepository = lecturersRepository;
  }

  async list(
    institutionId: string,
    pagination: { page: number; limit: number },
  ) {
    return this.lecturersRepository.findAllByInstitution(
      institutionId,
      pagination,
    );
  }

  async getById(id: string, institutionId: string) {
    const lecturer = await this.lecturersRepository.findById(id, institutionId);
    if (!lecturer) {
      throw new AppError(404, 'Lecturer not found.');
    }
    return lecturer;
  }

  async create(
    data: {
      firstName: string;
      lastName: string;
      email?: string | null;
      schoolId?: string | null;
      password: string;
    },
    institutionId: string,
  ) {
    const passwordHash = await bcrypt.hash(data.password, 10);
    return this.lecturersRepository.create({
      ...data,
      password: passwordHash,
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
    },
  ) {
    const existing = await this.lecturersRepository.findById(id, institutionId);
    if (!existing) {
      throw new AppError(404, 'Lecturer not found.');
    }
    return this.lecturersRepository.update(id, data);
  }

  async delete(id: string, institutionId: string) {
    const existing = await this.lecturersRepository.findById(id, institutionId);
    if (!existing) {
      throw new AppError(404, 'Lecturer not found.');
    }
    await this.lecturersRepository.delete(id);
  }

  async bulkUpload(
    csvBuffer: Buffer,
    options: BulkUploadOptions,
    institutionId: string,
    log: Logger,
  ) {
    const records = parse(csvBuffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, string>[];

    const yearPrefix = new Date().getFullYear().toString().slice(-2);
    const created: unknown[] = [];
    const duplicates: {
      row: number;
      data: LecturerRow;
      reason: string;
      existingId?: string;
    }[] = [];
    const errors: {
      row: number;
      data: Record<string, unknown>;
      messages: string[];
    }[] = [];

    const validRows: { index: number; data: LecturerRow }[] = [];
    const passwordRequiresSchoolId = (options.passwordPattern || '').includes('{schoolId}');
    const shouldGenerateSchoolId = (options.generateSchoolId ?? true) || passwordRequiresSchoolId;

    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const rowNum = i + 1;

      const rawPassword = raw.password || raw.Password || null;
      const rowData: LecturerRow = {
        firstName: raw.firstName || raw.first_name || raw.FirstName || '',
        lastName: raw.lastName || raw.last_name || raw.LastName || '',
        email: raw.email || raw.Email || null,
        schoolId: raw.schoolId || raw.school_id || raw.SchoolId || null,
        password: rawPassword,
      };

      const validation = createLecturerSchema.safeParse({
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
        const seqNum = options.startNumber + validRows.length;
        const seq = options.zeroPad > 0
          ? seqNum.toString().padStart(options.zeroPad, '0')
          : seqNum.toString();

        const pattern = options.schoolIdPattern || '{yearPrefix}{seq}';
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
      await this.lecturersRepository.findExistingByEmailsOrSchoolIds(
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

    const toCreate: LecturerRow[] = [];
    const toUpdate: { id: string; data: LecturerRow }[] = [];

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

    if (toCreate.length > 0) {
      const createRecords = await Promise.all(
        toCreate.map(async (data, index) => {
          const password = data.password
            ? data.password
            : this.resolvePasswordPattern(
                options.passwordPattern,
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
            institutionId,
          };
        }),
      );

      const createdRecords =
        await this.lecturersRepository.createMany(createRecords);
      created.push(...createdRecords);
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
      const updatedRecords = await this.lecturersRepository.updateMany(updates);
      created.push(...updatedRecords);
    }

    log.info(
      {
        institutionId,
        created: created.length,
        duplicates: duplicates.length,
        errors: errors.length,
        overrides: toUpdate.length,
      },
      'Bulk lecturer upload completed',
    );

    return { created, duplicates, errors };
  }

  private resolvePasswordPattern(
    pattern: string,
    data: LecturerRow,
    index: number,
  ): string {
    return pattern
      .replace(/\{schoolId\}/g, data.schoolId || '')
      .replace(/\{firstName\}/g, data.firstName || '')
      .replace(/\{lastName\}/g, data.lastName || '')
      .replace(/\{index\}/g, index.toString());
  }
}
