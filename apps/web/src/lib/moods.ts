export const SLUG_TO_MOOD: Record<string, string> = {
  ishq: "love",
  dard: "sad",
  sukoon: "life",
  khamoshi: "lonely",
  umeed: "motivational",
  yaadein: "other",
  khushi: "happy",
  dosti: "friendship",
};

export function apiMoodFor(slug: string): string {
  return SLUG_TO_MOOD[slug.toLowerCase()] ?? "";
}