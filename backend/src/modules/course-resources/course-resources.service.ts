import { randomUUID } from 'node:crypto';
import { CourseResourcesRepository } from './course-resources.repository.ts';
import { AppError } from '../../lib/error.ts';
import {
  generatePresignedUrl,
  deleteFromR2,
  extractR2Key,
} from '../../lib/r2.ts';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export class CourseResourcesService {
  private resourcesRepo: CourseResourcesRepository;

  constructor(resourcesRepo = new CourseResourcesRepository()) {
    this.resourcesRepo = resourcesRepo;
  }

  async listResources(courseOfferingId: string, institutionId: string) {
    return this.resourcesRepo.findResources(courseOfferingId);
  }

  async createPresignedUrl(
    courseOfferingId: string,
    fileType: string,
    fileExt: string,
  ) {
    const key = `resources/${courseOfferingId}/${randomUUID()}.${fileExt}`;

    const { url, fields, fileUrl } = await generatePresignedUrl(
      key,
      fileType,
      MAX_FILE_SIZE,
    );

    return { url, fields, key, fileUrl };
  }

  async uploadResource(
    courseOfferingId: string,
    metadata: {
      title: string;
      description?: string | null;
      fileUrl: string;
      fileType: string;
      fileSize: number;
    },
  ) {
    const resource = await this.resourcesRepo.createResource({
      title: metadata.title,
      description: metadata.description ?? null,
      fileUrl: metadata.fileUrl,
      fileType: metadata.fileType,
      fileSize: metadata.fileSize,
      courseOfferingId,
    });

    return resource;
  }

  async updateResource(
    id: string,
    courseOfferingId: string,
    data: {
      title?: string;
      description?: string | null;
    },
  ) {
    const existing = await this.resourcesRepo.findResourceById(
      id,
      courseOfferingId,
    );
    if (!existing) {
      throw new AppError(404, 'Resource not found.');
    }

    const updated = await this.resourcesRepo.updateResource(id, data);
    return updated;
  }

  async deleteResource(id: string, courseOfferingId: string) {
    const existing = await this.resourcesRepo.findResourceById(
      id,
      courseOfferingId,
    );
    if (!existing) {
      throw new AppError(404, 'Resource not found.');
    }

    const r2Key = extractR2Key(existing.fileUrl);
    if (r2Key) {
      await deleteFromR2(r2Key);
    }

    await this.resourcesRepo.deleteResource(id);
  }
}
