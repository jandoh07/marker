import { z } from "zod";

export const userSchema = z.object({
  id: z.uuid(),
  email: z.email().nullable(),
  schoolId: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(["ADMIN", "LECTURER", "STUDENT"]),
  institutionId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const institutionSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  subdomain: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type User = z.infer<typeof userSchema>;
export type Institution = z.infer<typeof institutionSchema>;
