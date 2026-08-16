import { UsersRepository, usersRepository as defaultUsersRepo } from '../user/users.repository.ts';

export class LecturersRepository {
  private usersRepo: UsersRepository;

  constructor(usersRepo: UsersRepository = defaultUsersRepo) {
    this.usersRepo = usersRepo;
  }

  async findAllByInstitution(
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    const { users, total, page, limit } =
      await this.usersRepo.findAllByInstitution(
        institutionId,
        'LECTURER',
        pagination,
        search,
      );
    return { lecturers: users, total, page, limit };
  }

  async findById(id: string, institutionId: string) {
    return this.usersRepo.findById(id, institutionId, 'LECTURER');
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email?: string | null;
    schoolId?: string | null;
    password: string;
    institutionId: string;
  }) {
    return this.usersRepo.create({ ...data, role: 'LECTURER' });
  }

  async createMany(
    records: {
      firstName: string;
      lastName: string;
      email?: string | null;
      schoolId?: string | null;
      password: string;
      institutionId: string;
    }[],
  ) {
    return this.usersRepo.createMany(
      records.map((r) => ({ ...r, role: 'LECTURER' as const })),
    );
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
    return this.usersRepo.update(id, institutionId, data, 'LECTURER');
  }

  async updateMany(updates: { id: string; data: Record<string, unknown> }[]) {
    return this.usersRepo.updateMany(updates);
  }

  async delete(id: string) {
    return this.usersRepo.delete(id);
  }

  async findExistingByEmailsOrSchoolIds(
    emails: string[],
    schoolIds: string[],
    institutionId: string,
  ) {
    return this.usersRepo.findExistingByEmailsOrSchoolIds(
      emails,
      schoolIds,
      institutionId,
    );
  }
}

export const lecturersRepository = new LecturersRepository();
