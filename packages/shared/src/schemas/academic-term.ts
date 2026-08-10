import { z } from "zod";

export const createAcademicTermSchema = z.object({
  name: z
    .string({ message: "Name is required." })
    .min(1, "Name cannot be empty."),
  startDate: z.iso.datetime({
    message: "startDate must be a valid ISO date string.",
  }),
  endDate: z.iso.datetime({
    message: "endDate must be a valid ISO date string.",
  }),
});

export const updateAcademicTermSchema = createAcademicTermSchema.partial();

export const academicTermSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  startDate: z.iso.datetime(),
  endDate: z.iso.datetime(),
  institutionId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type CreateAcademicTermInput = z.infer<typeof createAcademicTermSchema>;
export type UpdateAcademicTermInput = z.infer<typeof updateAcademicTermSchema>;
export type AcademicTerm = z.infer<typeof academicTermSchema>;
