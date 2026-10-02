import { z } from "zod";

export const registerSchema = z.object({
  institutionName: z
    .string({ message: "Institution name is required." })
    .min(2, "Institution name must be at least 2 characters."),
  subdomain: z
    .string({ message: "Subdomain is required." })
    .min(2, "Subdomain must be at least 2 characters.")
    .regex(
      /^[a-z0-9-]+$/,
      "Subdomain can only contain lowercase letters, numbers, and hyphens.",
    ),
  firstName: z
    .string({ message: "First name is required." })
    .min(1, "First name cannot be empty."),
  lastName: z
    .string({ message: "Last name is required." })
    .min(1, "Last name cannot be empty."),
  email: z.email("Invalid email address."),
  password: z
    .string({ message: "Password is required." })
    .min(8, "Password must be at least 8 characters long."),
});

export const loginSchema = z.object({
  identifier: z
    .string({ message: "Email or ID is required." })
    .min(1, "Email or ID cannot be empty."),
  password: z
    .string({ message: "Password is required." })
    .min(1, "Password cannot be empty."),
});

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

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type User = z.infer<typeof userSchema>;

export const sessionItemSchema = z.object({
  id: z.uuid(),
  userAgent: z.string(),
  ipAddress: z.string(),
  createdAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
  isRevoked: z.boolean(),
  isCurrent: z.boolean(),
});

export type SessionItem = z.infer<typeof sessionItemSchema>;

export const sessionListResponseSchema = z.object({
  data: z.object({
    active: z.array(sessionItemSchema),
    recent: z.array(sessionItemSchema),
  }),
});

export type SessionListResponse = z.infer<typeof sessionListResponseSchema>;

