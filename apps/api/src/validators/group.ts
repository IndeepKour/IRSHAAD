import { z } from "zod";

export const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Group name must be at least 2 characters")
    .max(60, "Group name must be at most 60 characters"),
  description: z
    .string()
    .trim()
    .max(300, "Description must be at most 300 characters")
    .optional()
    .default(""),
});

export const sendMessageSchema = z
  .object({
    text: z
      .string()
      .trim()
      .max(2000, "Message must be at most 2000 characters")
      .optional()
      .default(""),
    imageUrl: z.string().trim().max(2000).nullable().optional(),
  })
  .refine((data) => data.text.length > 0 || Boolean(data.imageUrl), {
    message: "Write a message or attach an image",
    path: ["text"],
  });

export const uploadImageSchema = z.object({
  image: z.string().min(1, "Image is required").max(10_000_000),
});
