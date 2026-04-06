import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(1).optional(),
  avatarUrl: z.string().url().optional(),
  savedNumber: z.number().int().nullable().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
