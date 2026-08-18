import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CoursesService } from './courses.service.ts';
import type { CoursesRepository } from './courses.repository.ts';
import type { Logger } from 'pino';

describe('CoursesService', () => {
  let mockRepo: Partial<CoursesRepository>;
  let coursesService: CoursesService;
  const mockLogger = {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  } as unknown as Logger;

  const institutionId = 'inst-123';

  beforeEach(() => {
    mockRepo = {
      findAllByInstitution: vi.fn().mockResolvedValue({
        courses: [
          {
            id: 'course-1',
            name: 'Intro to CS',
            code: 'CS101',
            description: 'Basic programming concepts',
            institutionId,
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      }),
      findStudentCourses: vi.fn().mockResolvedValue({
        offerings: [
          {
            id: 'offering-1',
            courseId: 'course-1',
            termId: 'term-1',
            lecturerId: 'lecturer-1',
            course: {
              id: 'course-1',
              name: 'Intro to CS',
              code: 'CS101',
              description: 'Basic programming concepts',
            },
            term: {
              id: 'term-1',
              name: 'Fall 2026',
            },
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      }),
      findLecturerCourses: vi.fn().mockResolvedValue({
        offerings: [
          {
            id: 'offering-1',
            courseId: 'course-1',
            termId: 'term-1',
            lecturerId: 'lecturer-1',
            course: {
              id: 'course-1',
              name: 'Intro to CS',
              code: 'CS101',
              description: 'Basic programming concepts',
            },
            term: {
              id: 'term-1',
              name: 'Fall 2026',
            },
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      }),
      findById: vi.fn().mockImplementation((id: string) =>
        id === 'course-1'
          ? Promise.resolve({
              id: 'course-1',
              name: 'Intro to CS',
              code: 'CS101',
              description: 'Basic programming concepts',
              institutionId,
            })
          : Promise.resolve(null),
      ),
      create: vi.fn().mockImplementation((data) =>
        Promise.resolve({
          id: 'course-new',
          ...data,
        }),
      ),
      findExistingByCodes: vi.fn().mockResolvedValue([]),
      createMany: vi.fn().mockImplementation((records: Record<string, unknown>[]) =>
        Promise.resolve(
          records.map((r, idx) => ({
            id: `created-id-${idx + 1}`,
            ...r,
          })),
        ),
      ),
      updateMany: vi.fn().mockResolvedValue([]),
    };

    coursesService = new CoursesService(mockRepo as CoursesRepository);
  });

  it('should list all institution courses when user role is ADMIN', async () => {
    const result = await coursesService.list(
      institutionId,
      { userId: 'admin-1', role: 'ADMIN' },
      { page: 1, limit: 20 },
    );

    expect(result.courses).toHaveLength(1);
    expect(mockRepo.findAllByInstitution).toHaveBeenCalledWith(
      institutionId,
      {
        page: 1,
        limit: 20,
      },
      undefined,
    );
  });

  it('should pass search parameter to repository when listing as ADMIN', async () => {
    await coursesService.list(
      institutionId,
      { userId: 'admin-1', role: 'ADMIN' },
      { page: 1, limit: 10 },
      undefined,
      'CS101',
    );

    expect(mockRepo.findAllByInstitution).toHaveBeenCalledWith(
      institutionId,
      {
        page: 1,
        limit: 10,
      },
      'CS101',
    );
  });

  it('should list enrolled courses when user role is STUDENT', async () => {
    const result = await coursesService.list(
      institutionId,
      { userId: 'student-1', role: 'STUDENT' },
      { page: 1, limit: 20 },
      'term-1',
    );

    expect(result.courses).toHaveLength(1);
    expect(mockRepo.findStudentCourses).toHaveBeenCalledWith(
      'student-1',
      institutionId,
      { page: 1, limit: 20 },
      'term-1',
    );
  });

  it('should list taught courses when user role is LECTURER', async () => {
    const result = await coursesService.list(
      institutionId,
      { userId: 'lecturer-1', role: 'LECTURER' },
      { page: 1, limit: 20 },
      'term-1',
    );

    expect(result.courses).toHaveLength(1);
    expect(mockRepo.findLecturerCourses).toHaveBeenCalledWith(
      'lecturer-1',
      institutionId,
      { page: 1, limit: 20 },
      'term-1',
    );
  });

  it('should create a new course as ADMIN', async () => {
    const course = await coursesService.create(
      { name: 'Calculus I', code: 'MATH101', description: 'Limits and derivatives' },
      institutionId,
    );

    expect(course.name).toBe('Calculus I');
    expect(mockRepo.create).toHaveBeenCalled();
  });

  it('should bulk upload courses from CSV', async () => {
    const csvContent = `name,code,description
Physics I,PHYS101,Classical mechanics`;

    const result = await coursesService.bulkUpload(
      Buffer.from(csvContent),
      false,
      institutionId,
      mockLogger,
    );

    expect(result.errors).toHaveLength(0);
    expect(result.created).toHaveLength(1);
    expect(mockRepo.createMany).toHaveBeenCalledTimes(1);
  });
});
