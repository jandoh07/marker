import { prisma } from '../../lib/prisma.ts';

export class CourseResourcesRepository {
  async findResources(courseOfferingId: string) {
    return prisma.courseResource.findMany({
      where: { courseOfferingId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findResourceById(id: string, courseOfferingId: string) {
    return prisma.courseResource.findFirst({
      where: { id, courseOfferingId },
    });
  }

  async createResource(data: {
    title: string;
    description?: string | null;
    fileUrl: string;
    fileType: string;
    fileSize: number;
    courseOfferingId: string;
  }) {
    return prisma.courseResource.create({
      data: {
        title: data.title,
        description: data.description ?? null,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
        fileSize: data.fileSize,
        courseOfferingId: data.courseOfferingId,
      },
    });
  }

  async updateResource(
    id: string,
    data: {
      title?: string;
      description?: string | null;
    },
  ) {
    return prisma.courseResource.update({
      where: { id },
      data,
    });
  }

  async deleteResource(id: string) {
    return prisma.courseResource.delete({ where: { id } });
  }
}
