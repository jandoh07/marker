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
