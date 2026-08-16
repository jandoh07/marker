import { z } from "zod";
import {
  createUserSchema,
  updateUserSchema,
  userResponseSchema,
  paginationSchema,
  type CreateUserInput,
  type UpdateUserInput,
} from "./user.ts";

export const createLecturerSchema = createUserSchema;
export const updateLecturerSchema = updateUserSchema;

export type CreateLecturerInput = CreateUserInput;
export type UpdateLecturerInput = UpdateUserInput;

export const lecturerSchema = userResponseSchema.extend({
  role: z.literal("LECTURER"),
});

export type Lecturer = z.infer<typeof lecturerSchema>;

export const lecturerListResponseSchema = z.object({
  message: z.string(),
  data: z.array(lecturerSchema),
  pagination: paginationSchema,
});

export const lecturerSingleResponseSchema = z.object({
  message: z.string(),
  data: lecturerSchema,
});

export type LecturerListResponse = z.infer<typeof lecturerListResponseSchema>;
export type LecturerSingleResponse = z.infer<
  typeof lecturerSingleResponseSchema
>;

