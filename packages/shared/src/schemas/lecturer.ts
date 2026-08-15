import { z } from "zod";
import {
  createUserSchema,
  updateUserSchema,
  userResponseSchema,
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
