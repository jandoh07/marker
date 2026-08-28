import type { Request, Response, NextFunction } from 'express';
import { CourseResourcesService } from './course-resources.service.ts';
import { updateResourceSchema } from '@marker/shared';

const resourcesService = new CourseResourcesService();

export const listResourcesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await resourcesService.listResources(
      req.params.offeringId as string,
      req.tenantId!,
    );

    res.status(200).json({
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const generatePresignedUrlController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { fileType, fileExt } = req.body;
    if (!fileType || !fileExt) {
      res.status(400).json({ error: 'fileType and fileExt are required' });
      return;
    }

    const result = await resourcesService.createPresignedUrl(
      req.params.offeringId as string,
      fileType,
      fileExt,
    );

    res.status(200).json({ data: result });
  } catch (error) {
    next(error);
  }
};

export const uploadResourceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { title, description, fileUrl, fileType, fileSize } = req.body;
    if (!title || !fileUrl || !fileType || fileSize === undefined) {
      res.status(400).json({ error: 'Missing required resource metadata' });
      return;
    }

    const resource = await resourcesService.uploadResource(
      req.params.offeringId as string,
      { title, description, fileUrl, fileType, fileSize },
    );

    res.status(201).json({
      message: 'Resource saved successfully',
      data: resource,
    });
  } catch (error) {
    next(error);
  }
};

export const updateResourceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = updateResourceSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const resource = await resourcesService.updateResource(
      req.params.id as string,
      req.params.offeringId as string,
      validation.data,
    );

    res.status(200).json({
      message: 'Resource updated successfully',
      data: resource,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteResourceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await resourcesService.deleteResource(
      req.params.id as string,
      req.params.offeringId as string,
    );

    res.status(200).json({ message: 'Resource deleted successfully' });
  } catch (error) {
    next(error);
  }
};
