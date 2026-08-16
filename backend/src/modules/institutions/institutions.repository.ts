import type { InstitutionSettingsUpdateInput } from '../../generated/prisma/models.ts';
import { prisma } from '../../lib/prisma.ts';

export class InstitutionsRepository {
  async getSettings(institutionId: string) {
    return prisma.institutionSettings.findUnique({
      where: { institutionId },
    });
  }

  async updateSettings(
    institutionId: string,
    data: InstitutionSettingsUpdateInput,
  ) {
    return prisma.institutionSettings.update({
      where: { institutionId },
      data,
    });
  }

  async incrementSchoolIdSequence(institutionId: string) {
    return prisma.institutionSettings.update({
      where: { institutionId },
      data: {
        schoolIdSequence: { increment: 1 },
      },
    });
  }
}
