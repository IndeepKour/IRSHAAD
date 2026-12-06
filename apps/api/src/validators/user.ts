import { z } from "zod";

export const MOOD_PREFERENCES = [
  "neutral",
  "happy",
  "sad",
  "love",
  "lonely",
  "motivated",
  "heartbreak",
] as const;

/** Accepts absolute URLs and local upload paths such as /uploads/a.png. */
const avatarSchema = z.union([
  z.url("Avatar must be a valid URL").max(2000),
  z
    .string()
    .regex(/^\/uploads\/[A-Za-z0-9._-]+$/, "Avatar must be a valid URL"),
]);

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50)
    .optional(),
  bio: z.string().trim().max(300, "Bio must be at most 300 characters").optional(),
  avatar: avatarSchema.nullable().optional(),
  moodPreference: z.enum(MOOD_PREFERENCES).optional(),
});