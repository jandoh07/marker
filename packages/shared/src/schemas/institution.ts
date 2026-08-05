import { z } from "zod";

export const institutionSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  subdomain: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type Institution = z.infer<typeof institutionSchema>;
