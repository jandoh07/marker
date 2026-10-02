import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { AppError } from '../../lib/error.ts';
import { InstitutionsRepository } from './institutions.repository.ts';
import { AuthRepository } from '../auth/auth.repository.ts';
import { CacheService } from '../../lib/cache.ts';
import { uploadToR2, deleteFromR2, extractR2Key } from '../../lib/r2.ts';
import {
  RESERVED_SUBDOMAINS,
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

  async uploadLogo(
    institutionId: string,
    file?: Express.Multer.File,
  ) {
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
