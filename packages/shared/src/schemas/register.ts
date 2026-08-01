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

export type RegisterInput = z.infer<typeof registerSchema>;
