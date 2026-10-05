import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { ZipArchive } from 'archiver';
import type { Response } from 'express';
import { AppError } from '../../lib/error.ts';
import { InstitutionsRepository } from './institutions.repository.ts';
import { AuthRepository } from '../auth/auth.repository.ts';
import { CacheService } from '../../lib/cache.ts';
import { uploadToR2, deleteFromR2, extractR2Key } from '../../lib/r2.ts';
import { convertToCsv } from '../../lib/csv.ts';
import {
  RESERVED_SUBDOMAINS,
  type DeleteInstitutionInput,
  type UpdateInstitutionSettingsInput,
  type UpdateSubdomainInput,
} from '@marker/shared';

const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
];

const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2MB

export class InstitutionsService {
  private institutionsRepository: InstitutionsRepository;
  private authRepository: AuthRepository;

  constructor(
    institutionRepository: InstitutionsRepository = new InstitutionsRepository(),
    authRepository: AuthRepository = new AuthRepository(),
  ) {
    this.institutionsRepository = institutionRepository;
    this.authRepository = authRepository;
  }

  async getInstitution(institutionId: string) {
    const institution =
      await this.institutionsRepository.findInstitutionById(institutionId);
    if (!institution) {
      throw new AppError(404, 'Institution not found');
    }
    return {
      id: institution.id,
      name: institution.name,
      subdomain: institution.subdomain,
      logoUrl: institution.logoUrl ?? null,
      createdAt: institution.createdAt,
      updatedAt: institution.updatedAt,
    };
  }

  async updateName(institutionId: string, name: string) {
    const institution =
      await this.institutionsRepository.findInstitutionById(institutionId);
    if (!institution) {
      throw new AppError(404, 'Institution not found');
    }

    const trimmedName = name.trim();
    const updated = await this.institutionsRepository.updateInstitutionName(
      institutionId,
      trimmedName,
    );

    return {
      id: updated.id,
      name: updated.name,
      subdomain: updated.subdomain,
      logoUrl: updated.logoUrl ?? null,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }

  async uploadLogo(institutionId: string, file?: Express.Multer.File) {
    if (!file) {
      throw new AppError(400, 'Logo file is required');
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new AppError(
        400,
        'Invalid file type. Allowed formats: PNG, JPEG, WebP, SVG',
      );
    }

    if (file.size > MAX_LOGO_SIZE) {
      throw new AppError(400, 'Logo file size exceeds the 2MB limit');
    }

    const institution =
      await this.institutionsRepository.findInstitutionById(institutionId);
    if (!institution) {
      throw new AppError(404, 'Institution not found');
    }

    if (institution.logoUrl) {
      const oldKey = extractR2Key(institution.logoUrl);
      if (oldKey) {
        await deleteFromR2(oldKey);
      }
    }

    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
    };
    const ext = extMap[file.mimetype] || 'png';
    const key = `logos/${institutionId}/${randomUUID()}.${ext}`;

    const logoUrl = await uploadToR2(key, file.buffer, file.mimetype);
    await this.institutionsRepository.updateInstitutionLogo(
      institutionId,
      logoUrl,
    );

    return { logoUrl };
  }

  async deleteLogo(institutionId: string) {
    const institution =
      await this.institutionsRepository.findInstitutionById(institutionId);
    if (!institution) {
      throw new AppError(404, 'Institution not found');
    }

    if (institution.logoUrl) {
      const oldKey = extractR2Key(institution.logoUrl);
      if (oldKey) {
        await deleteFromR2(oldKey);
      }
      await this.institutionsRepository.updateInstitutionLogo(
        institutionId,
        null,
      );
    }

    return { message: 'Institution logo deleted successfully' };
  }

  async changeSubdomain(
    params: UpdateSubdomainInput & {
      institutionId: string;
      userId: string;
      log?: any;
    },
  ) {
    const { institutionId, userId, newSubdomain, currentPassword, log } =
      params;

    const normalizedSubdomain = newSubdomain.toLowerCase().trim();

    if (RESERVED_SUBDOMAINS.includes(normalizedSubdomain as any)) {
      throw new AppError(400, 'This subdomain is reserved by the system');
    }

    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isPasswordValid) {
      throw new AppError(401, 'Current password is incorrect');
    }

    const institution =
      await this.institutionsRepository.findInstitutionById(institutionId);
    if (!institution) {
      throw new AppError(404, 'Institution not found');
    }

    if (institution.subdomain === normalizedSubdomain) {
      throw new AppError(
        400,
        'New subdomain must be different from current subdomain',
      );
    }

    const existingInstitution =
      await this.institutionsRepository.findInstitutionBySubdomain(
        normalizedSubdomain,
      );
    if (existingInstitution) {
      throw new AppError(409, 'This subdomain is already taken');
    }

    const oldSubdomain = institution.subdomain;

    await this.institutionsRepository.updateInstitutionSubdomain(
      institutionId,
      normalizedSubdomain,
    );

    await CacheService.delete(oldSubdomain);
    await CacheService.set(normalizedSubdomain, institutionId);

    await this.institutionsRepository.revokeAllInstitutionSessions(
      institutionId,
    );

    log?.info?.(
      { institutionId, oldSubdomain, newSubdomain: normalizedSubdomain },
      'Institution subdomain updated and all sessions revoked',
    );

    return {
      message:
        'Institution subdomain updated successfully. All active sessions have been revoked. Please sign in with the new subdomain.',
      data: {
        oldSubdomain,
        newSubdomain: normalizedSubdomain,
      },
    };
  }

  async deleteInstitution(
    params: DeleteInstitutionInput & {
      institutionId: string;
      userId: string;
      log?: any;
    },
  ) {
    const { institutionId, userId, password, confirmationSubdomain, log } =
      params;

    const institution =
      await this.institutionsRepository.findInstitutionById(institutionId);
    if (!institution) {
      throw new AppError(404, 'Institution not found');
    }

    if (
      institution.subdomain.toLowerCase() !==
      confirmationSubdomain.trim().toLowerCase()
    ) {
      throw new AppError(
        400,
        'Confirmation subdomain does not match the institution subdomain',
      );
    }

    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError(401, 'Current password is incorrect');
    }

    if (institution.logoUrl) {
      const oldKey = extractR2Key(institution.logoUrl);
      if (oldKey) {
        try {
          await deleteFromR2(oldKey);
        } catch (err) {
          log?.warn?.(
            { err },
            'Failed to delete logo file during institution deletion',
          );
        }
      }
    }

    await this.institutionsRepository.deleteInstitution(institutionId);
    await CacheService.delete(institution.subdomain);

    log?.info?.(
      { institutionId, subdomain: institution.subdomain },
      'Institution and all related data successfully deleted',
    );

    return { message: 'Institution deleted successfully' };
  }

  async exportInstitutionData(params: {
    institutionId: string;
    format: 'json' | 'csv';
    res: Response;
  }) {
    const { institutionId, format, res } = params;

    const raw =
      await this.institutionsRepository.getInstitutionExportData(institutionId);

    if (!raw.institution) {
      throw new AppError(404, 'Institution not found');
    }

    const students = raw.users
      .filter((u) => u.role === 'STUDENT')
      .map(({ role, ...rest }) => rest);
    const lecturers = raw.users
      .filter((u) => u.role === 'LECTURER')
      .map(({ role, ...rest }) => rest);
    const admins = raw.users
      .filter((u) => u.role === 'ADMIN')
      .map(({ role, schoolId, ...rest }) => rest);

    const userMap = new Map(raw.users.map((u) => [u.id, u]));

    const courseOfferings = raw.courseOfferings.map((o) => {
      const lecturer = userMap.get(o.lecturerId);
      return {
        id: o.id,
        courseCode: o.course.code,
        courseName: o.course.name,
        termName: o.term.name,
        lecturerName: lecturer
          ? `${lecturer.firstName} ${lecturer.lastName}`
          : 'Unassigned',
        lecturerEmail: lecturer?.email || '',
        createdAt: o.createdAt,
      };
    });

    const enrollments = raw.enrollments.map((e) => ({
      id: e.id,
      courseCode: e.courseOffering.course.code,
      termName: e.courseOffering.term.name,
      studentSchoolId: e.user.schoolId,
      studentName: `${e.user.firstName} ${e.user.lastName}`,
      studentEmail: e.user.email,
      enrolledAt: e.createdAt,
    }));

    const resources = raw.resources.map((r) => ({
      id: r.id,
      courseCode: r.courseOffering.course.code,
      termName: r.courseOffering.term.name,
      title: r.title,
      description: r.description,
      fileUrl: r.fileUrl,
      fileType: r.fileType,
      fileSize: r.fileSize,
      createdAt: r.createdAt,
    }));

    const assignments = raw.assignments.map((a) => ({
      id: a.id,
      courseCode: a.courseOffering.course.code,
      termName: a.courseOffering.term.name,
      title: a.title,
      description: a.description,
      maxScore: a.maxScore,
      dueDate: a.dueDate,
      createdAt: a.createdAt,
    }));

    const submissions = raw.submissions.map((s) => ({
      id: s.id,
      assignmentTitle: s.assignment.title,
      courseCode: s.assignment.courseOffering.course.code,
      studentSchoolId: s.student.schoolId,
      studentName: `${s.student.firstName} ${s.student.lastName}`,
      studentEmail: s.student.email,
      grade: s.grade,
      feedback: s.feedback,
      submittedAt: s.submittedAt,
    }));

    const quizzesForExport =
      format === 'json'
        ? raw.quizzes
        : raw.quizzes.map((q) => ({
            id: q.id,
            courseCode: q.courseOffering.course.code,
            termName: q.courseOffering.term.name,
            title: q.title,
            description: q.description,
            durationMins: q.durationMins,
            dueDate: q.dueDate,
            questionCount: q.questions.length,
            createdAt: q.createdAt,
          }));

    const quizAttempts = raw.quizAttempts.map((a) => ({
      id: a.id,
      quizTitle: a.quiz.title,
      courseCode: a.quiz.courseOffering.course.code,
      studentSchoolId: a.student.schoolId,
      studentName: `${a.student.firstName} ${a.student.lastName}`,
      studentEmail: a.student.email,
      score: a.score,
      maxScore: a.maxScore,
      status: a.status,
      startedAt: a.startedAt,
      submittedAt: a.submittedAt,
    }));

    const metadata = {
      institutionId: raw.institution.id,
      institutionName: raw.institution.name,
      subdomain: raw.institution.subdomain,
      exportFormat: format,
      exportedAt: new Date().toISOString(),
      counts: {
        students: students.length,
        lecturers: lecturers.length,
        admins: admins.length,
        terms: raw.terms.length,
        courses: raw.courses.length,
        courseOfferings: courseOfferings.length,
        enrollments: enrollments.length,
        resources: resources.length,
        assignments: assignments.length,
        submissions: submissions.length,
        quizzes: raw.quizzes.length,
        quizAttempts: quizAttempts.length,
      },
    };

    const datasets: Record<string, any[]> = {
      metadata: [metadata],
      settings: raw.settings ? [raw.settings] : [],
      students,
      lecturers,
      admins,
      'academic-terms': raw.terms,
      courses: raw.courses,
      'course-offerings': courseOfferings,
      enrollments,
      'course-resources': resources,
      assignments,
      'assignment-submissions': submissions,
      quizzes: quizzesForExport,
      'quiz-attempts': quizAttempts,
    };

    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `${raw.institution.subdomain}-export-${format}-${timestamp}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const archive = new ZipArchive({ zlib: { level: 9 } });

    archive.on('error', (err) => {
      throw err;
    });

    archive.pipe(res);

    for (const [name, rows] of Object.entries(datasets)) {
      if (format === 'json') {
        const jsonContent =
          name === 'metadata'
            ? JSON.stringify(rows[0], null, 2)
            : name === 'settings'
              ? JSON.stringify(rows[0] || null, null, 2)
              : JSON.stringify(rows, null, 2);
        archive.append(jsonContent, { name: `${name}.json` });
      } else {
        const csvContent = convertToCsv(rows);
        archive.append(csvContent, { name: `${name}.csv` });
      }
    }

    await archive.finalize();
  }

  async getSettings(institutionId: string) {
    const settings =
      await this.institutionsRepository.getSettings(institutionId);
    if (!settings) {
      throw new AppError(404, 'Institution settings not found');
    }
    return settings;
  }

  async updateSettings(
    institutionId: string,
    data: UpdateInstitutionSettingsInput,
  ) {
    return this.institutionsRepository.updateSettings(institutionId, data);
  }

  async incrementSchoolIdSequence(institutionId: string) {
    return this.institutionsRepository.incrementSchoolIdSequence(institutionId);
  }

  async resolvePasswordPattern(pattern: string, userTokens: any, seq: number) {
    return pattern
      .replace(/\{firstName\}/g, userTokens.firstName)
      .replace(/\{lastName\}/g, userTokens.lastName)
      .replace(/\{email\}/g, userTokens.email || '')
      .replace(/\{schoolId\}/g, userTokens.schoolId || '')
      .replace(/\{year\}/g, new Date().getFullYear().toString())
      .replace(/\{seq\}/g, seq.toString());
  }
}

export const institutionsService = new InstitutionsService(
  new InstitutionsRepository(),
);
