import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CourseOfferingsService } from './course-offerings.service.ts';
import type { CourseOfferingsRepository } from './course-offerings.repository.ts';
import type { CoursesRepository } from '../courses/courses.repository.ts';
import type { AcademicTermsRepository } from '../academic-terms/academic-terms.repository.ts';
import type { UsersRepository } from '../user/users.repository.ts';

describe('CourseOfferingsService', () => {
  let mockOfferingRepo: Partial<CourseOfferingsRepository>;
  let mockCoursesRepo: Partial<CoursesRepository>;
  let mockTermsRepo: Partial<AcademicTermsRepository>;
  let mockUsersRepo: Partial<UsersRepository>;
  let service: CourseOfferingsService;

  const institutionId = 'inst-123';
  const termId = 'term-123';
  const courseId = 'course-123';
  const lecturerId = 'lec-123';

  beforeEach(() => {
    mockOfferingRepo = {
      findByTerm: vi.fn().mockResolvedValue({
        offerings: [
          {
            id: 'off-1',
            courseId,
            termId,
            lecturerId,
            course: { id: courseId, name: 'Data Structures', code: 'CS201' },
            term: { id: termId, name: 'Fall 2026' },
            lecturer: { id: lecturerId, firstName: 'Kwame', lastName: 'Mensah' },
            enrollmentsCount: 10,
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      }),
      findById: vi.fn().mockImplementation((id: string) =>
        id === 'off-1'
          ? Promise.resolve({
              id: 'off-1',
              courseId,
              termId,
              lecturerId,
              course: { id: courseId, name: 'Data Structures', code: 'CS201' },
              term: { id: termId, name: 'Fall 2026' },
              lecturer: { id: lecturerId, firstName: 'Kwame', lastName: 'Mensah' },
              enrollmentsCount: 10,
              createdAt: '2026-01-01T00:00:00.000Z',
            })
          : Promise.resolve(null),
      ),
      findOfferingByCourseAndTerm: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue({
        id: 'off-1',
        courseId,
        termId,
        lecturerId,
        createdAt: new Date(),
      }),
      update: vi.fn().mockResolvedValue({
        id: 'off-1',
        courseId,
        termId,
        lecturerId: 'lec-456',
      }),
      delete: vi.fn().mockResolvedValue({ id: 'off-1' }),
    };

    mockCoursesRepo = {
      findById: vi.fn().mockImplementation((id: string) =>
        id === courseId
          ? Promise.resolve({
              id: courseId,
              name: 'Data Structures',
              code: 'CS201',
              institutionId,
            } as any)
          : Promise.resolve(null),
      ),
    };

    mockTermsRepo = {
      findById: vi.fn().mockImplementation((id: string) =>
        id === termId
          ? Promise.resolve({
              id: termId,
              name: 'Fall 2026',
              institutionId,
            } as any)
          : Promise.resolve(null),
      ),
    };

    mockUsersRepo = {
      findById: vi.fn().mockImplementation((id: string) =>
        id === lecturerId
          ? Promise.resolve({
              id: lecturerId,
              firstName: 'Kwame',
              lastName: 'Mensah',
              role: 'LECTURER',
              institutionId,
            } as any)
          : Promise.resolve(null),
      ),
    };

    service = new CourseOfferingsService(
      mockOfferingRepo as CourseOfferingsRepository,
      mockCoursesRepo as CoursesRepository,
      mockTermsRepo as AcademicTermsRepository,
      mockUsersRepo as UsersRepository,
    );
  });

  it('should list course offerings for an academic term', async () => {
    const result = await service.list(termId, institutionId, {
      page: 1,
      limit: 20,
    }, "test-user-id", "STUDENT");
    expect(result.offerings).toHaveLength(1);
    expect(result.offerings[0].course.code).toBe('CS201');
  });

  it('should throw 404 if academic term is not found during list', async () => {
    await expect(
      service.list('invalid-term', institutionId, { page: 1, limit: 20 }, "test-user-id", "STUDENT"),
    ).rejects.toThrow('Academic term not found.');
  });

  it('should create a course offering when course, term, and lecturer are valid', async () => {
    const offering = await service.create(
      { courseId, termId, lecturerId },
      institutionId,
    );
    expect(offering).toBeDefined();
    expect(offering?.course.code).toBe('CS201');
    expect(mockOfferingRepo.create).toHaveBeenCalledWith({
      courseId,
      termId,
      lecturerId,
    });
  });

  it('should throw 404 if course is not found during create', async () => {
    await expect(
      service.create(
        { courseId: 'non-existent', termId, lecturerId },
        institutionId,
      ),
    ).rejects.toThrow('Course not found in institution.');
  });

  it('should throw 400 if assigned user is not a LECTURER', async () => {
    mockUsersRepo.findById = vi.fn().mockResolvedValue({
      id: 'student-1',
      role: 'STUDENT',
      institutionId,
    });

    await expect(
      service.create(
        { courseId, termId, lecturerId: 'student-1' },
        institutionId,
      ),
    ).rejects.toThrow('Assigned user is not a registered lecturer in this institution.');
  });

  it('should throw 409 if course is already offered in the same term', async () => {
    mockOfferingRepo.findOfferingByCourseAndTerm = vi
      .fn()
      .mockResolvedValue({ id: 'existing-off' });

    await expect(
      service.create({ courseId, termId, lecturerId }, institutionId),
    ).rejects.toThrow('already offered');
  });

  it('should update assigned lecturer for an offering', async () => {
    mockUsersRepo.findById = vi.fn().mockResolvedValue({
      id: 'lec-456',
      role: 'LECTURER',
      institutionId,
    });

    const updated = await service.update(
      'off-1',
      { lecturerId: 'lec-456' },
      institutionId,
    );
    expect(mockOfferingRepo.update).toHaveBeenCalledWith('off-1', {
      lecturerId: 'lec-456',
    });
    expect(updated).toBeDefined();
  });

  it('should delete a course offering', async () => {
    await service.delete('off-1', institutionId);
    expect(mockOfferingRepo.delete).toHaveBeenCalledWith('off-1');
  });
});
