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

  async findInstitutionById(institutionId: string) {
    return prisma.institution.findUnique({
      where: { id: institutionId },
    });
  }

  async updateInstitutionLogo(institutionId: string, logoUrl: string | null) {
    return prisma.institution.update({
      where: { id: institutionId },
      data: { logoUrl },
    });
  }

  async findInstitutionBySubdomain(subdomain: string) {
    return prisma.institution.findUnique({
      where: { subdomain },
    });
  }

  async updateInstitutionSubdomain(
    institutionId: string,
    subdomain: string,
  ) {
    return prisma.institution.update({
      where: { id: institutionId },
      data: { subdomain },
    });
  }

  async revokeAllInstitutionSessions(institutionId: string) {
    return prisma.session.updateMany({
      where: {
        user: {
          institutionId,
        },
        isRevoked: false,
      },
      data: {
        isRevoked: true,
      },
    });
  }
}
