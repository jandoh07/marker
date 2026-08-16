import { UsersService, usersService as defaultUsersService } from '../user/users.service.ts';
import { UsersRepository } from '../user/users.repository.ts';
import { StudentsRepository } from './students.repository.ts';
import type { BulkUploadOptions, BulkUploadResult } from '@marker/shared';
import type { Logger } from 'pino';

export class StudentsService {
  private usersService: UsersService;

  constructor(repository?: StudentsRepository | UsersRepository | UsersService) {
    if (repository instanceof UsersService) {
      this.usersService = repository;
    } else if (repository instanceof UsersRepository) {
      this.usersService = new UsersService(repository);
    } else if (repository) {
      this.usersService = new UsersService(repository as unknown as UsersRepository);
    } else {
      this.usersService = defaultUsersService;
    }
  }

  async list(
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    const result = await this.usersService.list(
      'STUDENT',
      institutionId,
      pagination,
      search,
    );
    return {
      students: result.users,
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }

  async getById(id: string, institutionId: string) {
    return this.usersService.getById(id, institutionId, 'STUDENT');
  }

  async create(
    data: {
      firstName: string;
      lastName: string;
      email?: string | null;
      schoolId?: string | null;
      password?: string | null;
    },
    institutionId: string,
  ) {
    return this.usersService.create('STUDENT', data, institutionId);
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
  ) {
    return this.usersService.update(id, institutionId, data, 'STUDENT');
  }

  async delete(id: string, institutionId: string) {
    return this.usersService.delete(id, institutionId, 'STUDENT');
  }

  async bulkUpload(
    csvBuffer: Buffer,
    options: BulkUploadOptions,
    institutionId: string,
    log: Logger,
  ): Promise<BulkUploadResult> {
    return this.usersService.bulkUpload(
      'STUDENT',
      csvBuffer,
      options,
      institutionId,
      log,
    );
  }
}

export const studentsService = new StudentsService();
