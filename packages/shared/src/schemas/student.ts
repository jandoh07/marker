import { z } from "zod";
import {
  createUserSchema,
  updateUserSchema,
  userResponseSchema,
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


