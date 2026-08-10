import { AcademicTermsRepository } from './academic-terms.repository.ts';
import { AppError } from '../../lib/error.ts';

export class AcademicTermsService {
  private academicTermsRepository: AcademicTermsRepository;

  constructor(academicTermsRepository = new AcademicTermsRepository()) {
    this.academicTermsRepository = academicTermsRepository;
  }

  async list(
    institutionId: string,
    pagination: { page: number; limit: number },
  ) {
    return this.academicTermsRepository.findAllByInstitution(
      institutionId,
      pagination,
    );
  }

  async getCurrentTerm(institutionId: string) {
    const term = await this.academicTermsRepository.findCurrentTerm(institutionId);
    if (!term) {
      throw new AppError(404, 'No active academic term found.');
    }
    return term;
  }

  async getById(id: string, institutionId: string) {
    const term = await this.academicTermsRepository.findById(id, institutionId);
    if (!term) {
      throw new AppError(404, 'Academic term not found.');
    }
    return term;
  }

  async create(
    data: {
      name: string;
      startDate: string | Date;
      endDate: string | Date;
    },
    institutionId: string,
  ) {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new AppError(400, 'Invalid startDate or endDate.');
    }

    if (startDate >= endDate) {
      throw new AppError(400, 'startDate must be before endDate.');
    }

    return this.academicTermsRepository.create({
      name: data.name,
      startDate,
      endDate,
      institutionId,
    });
  }

  async update(
    id: string,
    institutionId: string,
    data: {
      name?: string;
      startDate?: string | Date;
      endDate?: string | Date;
    },
  ) {
    const existing = await this.academicTermsRepository.findById(id, institutionId);
    if (!existing) {
      throw new AppError(404, 'Academic term not found.');
    }

    const startDate = data.startDate ? new Date(data.startDate) : existing.startDate;
    const endDate = data.endDate ? new Date(data.endDate) : existing.endDate;

    if (startDate >= endDate) {
      throw new AppError(400, 'startDate must be before endDate.');
    }

    return this.academicTermsRepository.update(id, institutionId, {
      ...(data.name ? { name: data.name } : {}),
      startDate,
      endDate,
    });
  }

  async delete(id: string, institutionId: string) {
    const existing = await this.academicTermsRepository.findById(id, institutionId);
    if (!existing) {
      throw new AppError(404, 'Academic term not found.');
    }
    await this.academicTermsRepository.delete(id);
  }
}
