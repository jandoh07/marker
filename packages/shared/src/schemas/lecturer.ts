import { z } from "zod";

export const createLecturerSchema = z.object({
  firstName: z
    .string({ message: "First name is required." })
    .min(1, "First name cannot be empty."),
  lastName: z
    .string({ message: "Last name is required." })
    .min(1, "Last name cannot be empty."),
  email: z.email("Invalid email address.").optional().nullable(),
  schoolId: z.string().optional().nullable(),
  password: z.string(),
});

export const updateLecturerSchema = createLecturerSchema.partial();

export const lecturerSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  schoolId: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.literal("LECTURER"),
  institutionId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type CreateLecturerInput = z.infer<typeof createLecturerSchema>;
export type UpdateLecturerInput = z.infer<typeof updateLecturerSchema>;
export type Lecturer = z.infer<typeof lecturerSchema>;
