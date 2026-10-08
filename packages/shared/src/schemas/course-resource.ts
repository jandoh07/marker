import { z } from "zod";

export const createResourceSchema = z.object({
  title: z
    .string({ message: "Title is required." })
    .min(1, "Title cannot be empty."),
  description: z.string().optional().nullable(),
  fileUrl: z.string().min(1),
  fileType: z.string().min(1),
  fileSize: z.number().int().nonnegative(),
});

export const updateResourceSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
});

export const courseResourceSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string().nullable(),
  fileUrl: z.string(),
  fileType: z.string(),
  fileSize: z.number().int(),
  courseOfferingId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const resourceListResponseSchema = z.object({
  data: z.array(courseResourceSchema),
});

export const resourceSingleResponseSchema = z.object({
  message: z.string().optional(),
  data: courseResourceSchema,
});



export const deleteResourceResponseSchema = z.object({
  message: z.string(),
});

export const generatePresignedUrlRequestSchema = z.object({
  fileType: z.string().min(1),
  fileExt: z.string().min(1),
});

export const generatePresignedUrlResponseSchema = z.object({
  data: z.object({
    url: z.string().url(),
    fields: z.record(z.string(), z.string()).optional(),
    key: z.string(),
    fileUrl: z.string().url().optional(),
  }),
});

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
export type UpdateResourceInput = z.infer<typeof updateResourceSchema>;
export type CourseResource = z.infer<typeof courseResourceSchema>;
export type ResourceListResponse = z.infer<typeof resourceListResponseSchema>;
export type ResourceSingleResponse = z.infer<
  typeof resourceSingleResponseSchema
>;
export type DeleteResourceResponse = z.infer<
  typeof deleteResourceResponseSchema
>;
export type GeneratePresignedUrlRequest = z.infer<
  typeof generatePresignedUrlRequestSchema
>;
export type GeneratePresignedUrlResponse = z.infer<
  typeof generatePresignedUrlResponseSchema
>;
