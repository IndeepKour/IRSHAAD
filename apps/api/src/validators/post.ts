import { z } from "zod";

export const POST_TYPES = ["shayari", "quote", "poem"] as const;
export const POST_MOODS = [
  "sad",
  "happy",
  "love",
  "lonely",
  "motivational",
  "friendship",
  "life",
  "other",
] as const;

const stickerSchema = z.object({
  id: z.string().min(1),
  x: z.number().default(50),
  y: z.number().default(50),
  scale: z.number().default(1),
  rotation: z.number().default(0),
});

const designSchema = z.object({
  size: z.enum(["square", "portrait", "tall", "story", "landscape"]).default("portrait"),
  backgroundType: z.enum(["color", "image", "template"]).default("color"),
  backgroundColor: z.string().max(20).default("#F5EEE4"),
  backgroundUrl: z.string().max(2000).nullable().default(null),
  templateId: z.string().max(200).nullable().default(null),
  textColor: z.string().max(20).default("#49382F"),
  fontFamily: z.string().max(100).default("serif"),
  fontSize: z.number().min(1).max(200).default(18),
  alignment: z.enum(["left", "center", "right"]).default("center"),
  verticalAlign: z.enum(["top", "center", "bottom"]).default("center"),
  filter: z.string().max(120).default("none"),
  effects: z
    .object({
      overlay: z.number().min(0).max(100),
      blur: z.number().min(0).max(20),
      grain: z.boolean(),
      vignette: z.boolean(),
    })
    .partial()
    .default({}),
  stickers: z.array(stickerSchema).default([]),
});

const pageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Page content is required")
    .max(5000, "Page content must be at most 5000 characters"),
  design: designSchema.optional(),
});

export const createPostSchema = z.object({
  title: z.string().trim().max(200).optional(),
  content: z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(5000, "Content must be at most 5000 characters"),
  type: z.enum(POST_TYPES).default("shayari"),
  mood: z.enum(POST_MOODS).default("other"),
  design: designSchema.optional(),
  pages: z.array(pageSchema).max(3, "A post can have at most 3 pages").default([]),
});

export const updatePostSchema = createPostSchema.partial();