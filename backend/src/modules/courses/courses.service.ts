import { CoursesRepository } from './courses.repository.ts';
import { AppError } from '../../lib/error.ts';
import { parse } from 'csv-parse/sync';
import { createCourseSchema } from '@marker/shared';
import type { Logger } from 'pino';

type CourseRow = {
  name: string;
  code: string;
  description?: string | null;
};

export class CoursesService {
  private coursesRepository: CoursesRepository;

  constructor(coursesRepository = new CoursesRepository()) {
    this.coursesRepository = coursesRepository;
  }

  async list(
    institutionId: string,
    userContext: { userId: string; role: string },
    pagination: { page: number; limit: number },
    termId?: string,
  ) {
    if (userContext.role === 'STUDENT') {
      const result = await this.coursesRepository.findStudentCourses(
        userContext.userId,
        institutionId,
        pagination,
        termId,
      );
      return {
        courses: result.offerings,
        total: result.total,
        page: result.page,
        limit: result.limit,
      };
    }

    if (userContext.role === 'LECTURER') {
      const result = await this.coursesRepository.findLecturerCourses(
        userContext.userId,
        institutionId,
        pagination,
        termId,
      );
      return {
        courses: result.offerings,
        total: result.total,
        page: result.page,
        limit: result.limit,
      };
    }

    // Default for ADMIN or master catalog view
    return this.coursesRepository.findAllByInstitution(
      institutionId,
      pagination,
    );
  }

  async getById(id: string, institutionId: string) {
    const course = await this.coursesRepository.findById(id, institutionId);
    if (!course) {
      throw new AppError(404, 'Course not found.');
    }
    return course;
  }

  async create(
    data: {
      name: string;
      code: string;
      description?: string | null;
    },
    institutionId: string,
  ) {
    return this.coursesRepository.create({
      ...data,
      institutionId,
    });
  }

  async update(
    id: string,
    institutionId: string,
    data: {
      name?: string;
      code?: string;
      description?: string | null;
    },
  ) {
    const existing = await this.coursesRepository.findById(id, institutionId);
    if (!existing) {
      throw new AppError(404, 'Course not found.');
    }
    return this.coursesRepository.update(id, data);
  }

  async delete(id: string, institutionId: string) {
    const existing = await this.coursesRepository.findById(id, institutionId);
    if (!existing) {
      throw new AppError(404, 'Course not found.');
    }
    await this.coursesRepository.delete(id);
  }

  async bulkUpload(
    csvBuffer: Buffer,
    overrideDuplicates: boolean,
    institutionId: string,
    log: Logger,
  ) {
    const records = parse(csvBuffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, string>[];

    const created: unknown[] = [];
    const duplicates: {
      row: number;
      data: CourseRow;
      reason: string;
      existingId?: string;
    }[] = [];
    const errors: {
      row: number;
      data: Record<string, unknown>;
      messages: string[];
    }[] = [];

    const validRows: { index: number; data: CourseRow }[] = [];

    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const rowNum = i + 1;

      const rowData = {
        name: raw.name || raw.Name || '',
        code: raw.code || raw.Code || '',
        description: raw.description || raw.Description || null,
      };

      const validation = createCourseSchema.safeParse(rowData);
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

      validRows.push({ index: rowNum, data: rowData });
    }

    const codes = validRows.map((r) => r.data.code);
    const existingRecords = await this.coursesRepository.findExistingByCodes(
      codes,
      institutionId,
    );

    const existingCodeMap = new Map(existingRecords.map((r) => [r.code, r]));

    const toCreate: CourseRow[] = [];
    const toUpdate: { id: string; data: CourseRow }[] = [];

    for (const { index, data } of validRows) {
      const match = existingCodeMap.get(data.code);

      if (match) {
        const reason = `Course code "${data.code}" already exists`;

        if (overrideDuplicates) {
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
      const createRecords = toCreate.map((data) => ({
        name: data.name,
        code: data.code,
        description: data.description || null,
        institutionId,
      }));

      const createdRecords =
        await this.coursesRepository.createMany(createRecords);
      created.push(...createdRecords);
    }

    if (toUpdate.length > 0) {
      const updates = toUpdate.map(({ id, data }) => ({
        id,
        data: {
          name: data.name,
          code: data.code,
          ...(data.description !== undefined
            ? { description: data.description || null }
            : {}),
        },
      }));
      const updatedRecords = await this.coursesRepository.updateMany(updates);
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
      'Bulk course upload completed',
    );

    return { created, duplicates, errors };
  }
}
