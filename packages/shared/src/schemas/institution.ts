import { z } from "zod";

export const institutionSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  subdomain: z.string(),
  logoUrl: z.string().nullable().optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type Institution = z.infer<typeof institutionSchema>;

export const institutionSettingsSchema = z.object({
  id: z.string(),
  institutionId: z.string(),
  generateSchoolId: z.boolean(),
  schoolIdPattern: z.string(),
  schoolIdSequence: z.number().int().min(0),
  schoolIdZeroPad: z.number().int().min(0).max(10),
  passwordPattern: z.string(),
  allowUserPasswordChange: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type InstitutionSettings = z.infer<typeof institutionSettingsSchema>;

export const updateInstitutionSettingsSchema = z.object({
  generateSchoolId: z.boolean().optional(),
  schoolIdPattern: z.string().optional(),
  schoolIdZeroPad: z.number().int().min(0).max(10).optional(),
  passwordPattern: z.string().optional(),
  allowUserPasswordChange: z.boolean().optional(),
});

export type UpdateInstitutionSettingsInput = z.infer<
  typeof updateInstitutionSettingsSchema
>;

export const RESERVED_SUBDOMAINS = [
  'admin',
  'api',
  'app',
  'auth',
  'billing',
  'dev',
  'localhost',
  'mail',
  'public',
  'settings',
  'staging',
  'static',
  'support',
  'test',
  'www',
] as const;

export const updateSubdomainSchema = z.object({
  newSubdomain: z
    .string({ message: 'Subdomain is required.' })
    .min(2, 'Subdomain must be at least 2 characters.')
    .max(63, 'Subdomain cannot exceed 63 characters.')
    .regex(
      /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/,
      'Subdomain can only contain lowercase letters, numbers, and hyphens, and cannot start or end with a hyphen.',
    ),
  currentPassword: z
    .string({ message: 'Current password is required.' })
    .min(1, 'Current password cannot be empty.'),
});

export type UpdateSubdomainInput = z.infer<typeof updateSubdomainSchema>;

export const updateInstitutionNameSchema = z.object({
  name: z
    .string({ message: 'Institution name is required.' })
    .trim()
    .min(2, 'Institution name must be at least 2 characters.')
    .max(100, 'Institution name cannot exceed 100 characters.'),
});

export type UpdateInstitutionNameInput = z.infer<
  typeof updateInstitutionNameSchema
>;

export const deleteInstitutionSchema = z.object({
  password: z
    .string({ message: 'Current password is required.' })
    .min(1, 'Current password cannot be empty.'),
  confirmationSubdomain: z
    .string({ message: 'Subdomain confirmation is required.' })
    .min(1, 'Subdomain confirmation cannot be empty.'),
});

export type DeleteInstitutionInput = z.infer<typeof deleteInstitutionSchema>;



