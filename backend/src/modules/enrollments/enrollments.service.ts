import { EnrollmentsRepository } from './enrollments.repository.ts';
import { CourseOfferingsRepository } from '../course-offerings/course-offerings.repository.ts';
import { UsersRepository } from '../user/users.repository.ts';
import { AppError } from '../../lib/error.ts';

export class EnrollmentsService {
  private enrollmentsRepository: EnrollmentsRepository;
  private courseOfferingsRepository: CourseOfferingsRepository;
  private usersRepository: UsersRepository;

  constructor(
    enrollmentsRepository = new EnrollmentsRepository(),
    courseOfferingsRepository = new CourseOfferingsRepository(),
    usersRepository = new UsersRepository(),
  ) {
    this.enrollmentsRepository = enrollmentsRepository;
    this.courseOfferingsRepository = courseOfferingsRepository;
    this.usersRepository = usersRepository;
  }

  private async requireOffering(offeringId: string, institutionId: string) {
    const offering = await this.courseOfferingsRepository.findById(
      offeringId,
      institutionId,
    );
    if (!offering) throw new AppError(404, 'Course offering not found.');
    return offering;
  }

  async list(
    offeringId: string,
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    await this.requireOffering(offeringId, institutionId);
    const result = await this.enrollmentsRepository.findByOffering(
      offeringId,
      pagination,
      search,
    );
    return result;
  }

  async listEligible(
    offeringId: string,
    institutionId: string,
    pagination: { page: number; limit: number },
    search?: string,
  ) {
    await this.requireOffering(offeringId, institutionId);
    return this.enrollmentsRepository.findEligibleStudents(
      offeringId,
      institutionId,
      pagination,
      search,
    );
  }

  async enroll(offeringId: string, studentId: string, institutionId: string) {
    await this.requireOffering(offeringId, institutionId);

    const student = await this.usersRepository.findById(
      studentId,
      institutionId,
    );
    if (!student || student.role !== 'STUDENT') {
      throw new AppError(
        400,
        'The specified user is not a registered student in this institution.',
      );
    }

    const existing = await this.enrollmentsRepository.findByUserAndOffering(
      studentId,
      offeringId,
    );
    if (existing) {
      throw new AppError(
        409,
        'Student is already enrolled in this course offering.',
      );
    }

    return this.enrollmentsRepository.create({
      userId: studentId,
      courseOfferingId: offeringId,
    });
  }

  async enrollBulk(
    offeringId: string,
    studentIds: string[],
    institutionId: string,
  ) {
    await this.requireOffering(offeringId, institutionId);

    const students = await Promise.all(
      studentIds.map((id) => this.usersRepository.findById(id, institutionId)),
    );

    const invalidStudents = studentIds.filter((id, i) => {
      const s = students[i];
      return !s || s.role !== 'STUDENT';
    });

    if (invalidStudents.length > 0) {
      throw new AppError(
        400,
        `The following IDs are not valid students in this institution: ${invalidStudents.join(', ')}`,
      );
    }

    const existingChecks = await Promise.all(
      studentIds.map((id) =>
        this.enrollmentsRepository.findByUserAndOffering(id, offeringId),
      ),
    );

    const toEnroll = studentIds.filter((_, i) => !existingChecks[i]);
    const skipped = studentIds.length - toEnroll.length;

    if (toEnroll.length > 0) {
      await this.enrollmentsRepository.createMany(
        toEnroll.map((userId) => ({ userId, courseOfferingId: offeringId })),
      );
    }

    return { enrolled: toEnroll.length, skipped };
  }

  async unenroll(
    enrollmentId: string,
    offeringId: string,
    institutionId: string,
  ) {
    await this.requireOffering(offeringId, institutionId);

    const enrollment = await this.enrollmentsRepository.findById(enrollmentId);
    if (!enrollment || enrollment.courseOfferingId !== offeringId) {
      throw new AppError(404, 'Enrollment not found.');
    }

    await this.enrollmentsRepository.delete(enrollmentId);
  }
}
