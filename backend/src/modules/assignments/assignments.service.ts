import { AssignmentsRepository } from './assignments.repository.ts';
import { AppError } from '../../lib/error.ts';
import { generatePresignedUrl } from '../../lib/r2.ts';
import { CourseOfferingsRepository } from '../course-offerings/course-offerings.repository.ts';
import { Prisma } from '../../generated/prisma/client.ts';
import { randomUUID } from 'node:crypto';

export class AssignmentsService {
  private assignmentsRepository: AssignmentsRepository;
  private courseOfferingsRepository: CourseOfferingsRepository;

  constructor(
    assignmentsRepository = new AssignmentsRepository(),
    courseOfferingsRepository = new CourseOfferingsRepository()
  ) {
    this.assignmentsRepository = assignmentsRepository;
    this.courseOfferingsRepository = courseOfferingsRepository;
  }

  async create(
    offeringId: string,
    institutionId: string,
    data: {
      title: string;
      description?: string | null;
      attachments?: Prisma.InputJsonValue | null;
      maxScore?: number;
      dueDate: string;
    },
  ) {
    const offering = await this.courseOfferingsRepository.findById(
      offeringId,
      institutionId,
    );
    if (!offering) {
      throw new AppError(404, 'Course offering not found.');
    }

    return this.assignmentsRepository.create({
      courseOfferingId: offeringId,
      title: data.title,
      description: data.description,
      attachments: data.attachments || Prisma.JsonNull,
      maxScore: data.maxScore ?? 100,
      dueDate: new Date(data.dueDate),
    });
  }

  async list(offeringId: string, role: string, studentId?: string) {
    if (role === 'STUDENT' && studentId) {
      return this.assignmentsRepository.findAllByOfferingWithStudentSubmission(
        offeringId,
        studentId,
      );
    }
    return this.assignmentsRepository.findAllByOffering(offeringId);
  }

  async get(id: string, offeringId: string, role: string, studentId?: string) {
    let assignment;
    if (role === 'STUDENT' && studentId) {
      assignment =
        await this.assignmentsRepository.findByIdWithStudentSubmission(
          id,
          offeringId,
          studentId,
        );
    } else {
      assignment = await this.assignmentsRepository.findById(id, offeringId);
    }

    if (!assignment) {
      throw new AppError(404, 'Assignment not found.');
    }
    return assignment;
  }

  async update(
    id: string,
    offeringId: string,
    data: {
      title?: string;
      description?: string | null;
      attachments?: Prisma.InputJsonValue | null;
      maxScore?: number;
      dueDate?: string;
    },
  ) {
    const assignment = await this.assignmentsRepository.findById(
      id,
      offeringId,
    );
    if (!assignment) {
      throw new AppError(404, 'Assignment not found.');
    }

    const updateData: Prisma.AssignmentUpdateInput = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.attachments !== undefined)
      updateData.attachments = data.attachments || Prisma.JsonNull;
    if (data.maxScore !== undefined) updateData.maxScore = data.maxScore;
    if (data.dueDate !== undefined) updateData.dueDate = new Date(data.dueDate);

    return this.assignmentsRepository.update(id, updateData);
  }

  async delete(id: string, offeringId: string) {
    const assignment = await this.assignmentsRepository.findById(
      id,
      offeringId,
    );
    if (!assignment) {
      throw new AppError(404, 'Assignment not found.');
    }
    await this.assignmentsRepository.delete(id);
  }

  async listSubmissions(assignmentId: string, offeringId: string) {
    const assignment = await this.assignmentsRepository.findById(
      assignmentId,
      offeringId,
    );
    if (!assignment) {
      throw new AppError(404, 'Assignment not found.');
    }
    return this.assignmentsRepository.findAllSubmissions(assignmentId);
  }

  async submit(
    assignmentId: string,
    offeringId: string,
    studentId: string,
    data: {
      description?: string | null;
      attachments?: Prisma.InputJsonValue | null;
    },
  ) {
    const assignment = await this.assignmentsRepository.findById(
      assignmentId,
      offeringId,
    );
    if (!assignment) {
      throw new AppError(404, 'Assignment not found.');
    }

    if (!data.description && !data.attachments) {
      throw new AppError(
        400,
        'Must provide either description or attachments.',
      );
    }

    return this.assignmentsRepository.upsertSubmission(
      assignmentId,
      studentId,
      {
        description: data.description,
        attachments: data.attachments || Prisma.JsonNull,
      },
    );
  }

  async gradeSubmission(
    assignmentId: string,
    offeringId: string,
    submissionId: string,
    data: { grade: number; feedback?: string | null },
  ) {
    const assignment = await this.assignmentsRepository.findById(
      assignmentId,
      offeringId,
    );
    if (!assignment) {
      throw new AppError(404, 'Assignment not found.');
    }

    const submission = await this.assignmentsRepository.findSubmissionById(
      submissionId,
      assignmentId,
    );
    if (!submission) {
      throw new AppError(404, 'Submission not found.');
    }

    return this.assignmentsRepository.updateSubmissionGrade(
      submissionId,
      data.grade,
      data.feedback,
    );
  }

  async generatePresignedUrl(
    offeringId: string,
    fileType: string,
    fileExt: string,
    prefix: string = 'assignments',
  ) {
    const key = `${prefix}/${offeringId}/${randomUUID()}.${fileExt}`;
    const { url, fields, fileUrl } = await generatePresignedUrl(key, fileType);
    return { url, fields, key, fileUrl };
  }

  async listGlobal(
    userId: string,
    role: string,
    institutionId: string,
    query: {
      page?: number;
      limit?: number;
      courseOfferingId?: string;
      status?: 'upcoming' | 'past';
    },
  ) {
    return this.assignmentsRepository.findGlobal({
      userId,
      role,
      institutionId,
      courseOfferingId: query.courseOfferingId,
      status: query.status,
      page: query.page,
      limit: query.limit,
    });
  }
}
