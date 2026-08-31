import { CourseOfferingsRepository } from './course-offerings.repository.ts';
import { CoursesRepository } from '../courses/courses.repository.ts';
import { AcademicTermsRepository } from '../academic-terms/academic-terms.repository.ts';
import { UsersRepository } from '../user/users.repository.ts';
import { AppError } from '../../lib/error.ts';

export class CourseOfferingsService {
  private courseOfferingsRepository: CourseOfferingsRepository;
  private coursesRepository: CoursesRepository;
  private academicTermsRepository: AcademicTermsRepository;
  private usersRepository: UsersRepository;

  constructor(
    courseOfferingsRepository = new CourseOfferingsRepository(),
    coursesRepository = new CoursesRepository(),
    academicTermsRepository = new AcademicTermsRepository(),
    usersRepository = new UsersRepository(),
  ) {
    this.courseOfferingsRepository = courseOfferingsRepository;
    this.coursesRepository = coursesRepository;
    this.academicTermsRepository = academicTermsRepository;
    this.usersRepository = usersRepository;
  }

  async list(
    termId: string | undefined,
    institutionId: string,
    pagination: { page: number; limit: number },
    userId: string,
    role: string,
    search?: string,
  ) {
    let resolvedTermId = termId;

    if (!resolvedTermId) {
      const currentTerm = await this.academicTermsRepository.findCurrentTerm(
        institutionId,
      );
      if (!currentTerm) {
        return {
          offerings: [],
          total: 0,
          page: pagination.page,
          limit: pagination.limit,
        };
      }
      resolvedTermId = currentTerm.id;
    } else {
      const term = await this.academicTermsRepository.findById(
        resolvedTermId,
        institutionId,
      );
      if (!term) {
        throw new AppError(404, 'Academic term not found.');
      }
    }

    return this.courseOfferingsRepository.findByTerm(
      resolvedTermId,
      institutionId,
      pagination,
      userId,
      role,
      search,
    );
  }

  async getById(id: string, institutionId: string) {
    const offering = await this.courseOfferingsRepository.findById(
      id,
      institutionId,
    );
    if (!offering) {
      throw new AppError(404, 'Course offering not found.');
    }
    return offering;
  }

  async create(
    data: {
      courseId: string;
      termId: string;
      lecturerId: string;
    },
    institutionId: string,
  ) {
    const course = await this.coursesRepository.findById(
      data.courseId,
      institutionId,
    );
    if (!course) {
      throw new AppError(404, 'Course not found in institution.');
    }

    const term = await this.academicTermsRepository.findById(
      data.termId,
      institutionId,
    );
    if (!term) {
      throw new AppError(404, 'Academic term not found in institution.');
    }

    const lecturer = await this.usersRepository.findById(
      data.lecturerId,
      institutionId,
    );
    if (!lecturer || lecturer.role !== 'LECTURER') {
      throw new AppError(
        400,
        'Assigned user is not a registered lecturer in this institution.',
      );
    }

    const existing =
      await this.courseOfferingsRepository.findOfferingByCourseAndTerm(
        data.courseId,
        data.termId,
      );
    if (existing) {
      throw new AppError(
        409,
        `Course "${course.code} - ${course.name}" is already offered in ${term.name}.`,
      );
    }

    const created = await this.courseOfferingsRepository.create(data);
    return this.courseOfferingsRepository.findById(created.id, institutionId);
  }

  async update(
    id: string,
    data: {
      lecturerId: string;
    },
    institutionId: string,
  ) {
    const existing = await this.courseOfferingsRepository.findById(
      id,
      institutionId,
    );
    if (!existing) {
      throw new AppError(404, 'Course offering not found.');
    }

    const lecturer = await this.usersRepository.findById(
      data.lecturerId,
      institutionId,
    );
    if (!lecturer || lecturer.role !== 'LECTURER') {
      throw new AppError(
        400,
        'Assigned user is not a registered lecturer in this institution.',
      );
    }

    await this.courseOfferingsRepository.update(id, data);
    return this.courseOfferingsRepository.findById(id, institutionId);
  }

  async delete(id: string, institutionId: string) {
    const existing = await this.courseOfferingsRepository.findById(
      id,
      institutionId,
    );
    if (!existing) {
      throw new AppError(404, 'Course offering not found.');
    }

    await this.courseOfferingsRepository.delete(id);
  }
}
