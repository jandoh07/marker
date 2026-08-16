import { AppError } from '../../lib/error.ts';
import { InstitutionsRepository } from './institutions.repository.js';
import type { UpdateInstitutionSettingsInput } from '@marker/shared';

export class InstitutionsService {
  private institutionsRepository: InstitutionsRepository;

  constructor(institutionRepository: InstitutionsRepository) {
    this.institutionsRepository = institutionRepository;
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
