import { z } from "zod";
import {
  createUserSchema,
  updateUserSchema,
  userResponseSchema,
  paginationSchema,
  type CreateUserInput,
  type UpdateUserInput,
} from "./user.ts";

export const createStudentSchema = createUserSchema;
export const updateStudentSchema = updateUserSchema;

export type CreateStudentInput = CreateUserInput;
export type UpdateStudentInput = UpdateUserInput;

export const studentSchema = userResponseSchema.extend({
  role: z.literal("STUDENT"),
});

export type Student = z.infer<typeof studentSchema>;

export const studentListResponseSchema = z.object({
  message: z.string(),
  data: z.array(studentSchema),
  pagination: paginationSchema,
});

export const studentSingleResponseSchema = z.object({
  message: z.string(),
  data: studentSchema,
});

export type StudentListResponse = z.infer<typeof studentListResponseSchema>;
export type StudentSingleResponse = z.infer<typeof studentSingleResponseSchema>;



