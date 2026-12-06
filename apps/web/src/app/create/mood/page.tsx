"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { fonts } from "@/app/create/fonts";
import { apiFetch, clearSession, getToken, type PostData, type PostDesign } from "@/lib/api";

interface DraftPage {
  id: number;
  content: string;
  background: string;
  uploadedImage: string | null;
  fontId: string;
  filterId: string;
  size: "small" | "medium" | "large" | "extra-large";
  sticker: string | null;
  textColor?: string;
  alignment?: "left" | "center" | "right";
  verticalAlign?: "top" | "center" | "bottom";
}

interface Draft {
  pages: DraftPage[];
}

const MOODS = [
  { value: "sad", label: "Sad", emoji: "🥀" },
  { value: "happy", label: "Happy", emoji: "☀️" },
  { value: "love", label: "Love", emoji: "♡" },
  { value: "lonely", label: "Lonely", emoji: "☾" },
  { value: "motivational", label: "Motivational", emoji: "✦" },
  { value: "friendship", label: "Friendship", emoji: "∞" },
  { value: "life", label: "Life", emoji: "⌁" },
  { value: "other", label: "Other", emoji: "✧" },
] as const;

const POST_TYPES = [
  { value: "shayari", label: "Shayari" },
  { value: "quote", label: "Quote" },
  { value: "poem", label: "Poem" },
] as const;

const SIZE_TO_ENUM: Record<DraftPage["size"], string> = {
  small: "square",
  medium: "portrait",
  large: "tall",
  "extra-large": "story",
};

/** Same CSS filter presets the editor offers, so pages keep their look. */
const FILTERS: Record<string, string> = {
  original: "none",
  soft: "brightness(1.05) saturate(.8)",
  warm: "sepia(.15) saturate(1.1)",
  moody: "brightness(.82) saturate(.8)",
  fade: "contrast(.85) brightness(1.08)",
  muted: "saturate(.55)",
  contrast: "contrast(1.15)",
  dreamy: "brightness(1.06) contrast(.88) saturate(.75)",
};

const PLACEHOLDER = "Type your words here...";

export default function CreateMoodPage() {
  const router = useRouter();

  const [draft] = useState<Draft | null>(() => {
    try {
      const raw = sessionStorage.getItem("irshaad-post-draft");

      if (!raw) return null;

      const parsed = JSON.parse(raw) as Draft;

      return parsed.pages && parsed.pages.length > 0 ? parsed : null;
    } catch {
      return null;
    }
  });
  const [authReady] = useState(() => !!getToken());
  const [mood, setMood] = useState<string>("love");
  const [type, setType] = useState<string>("shayari");
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authReady) {
      router.replace("/login");
      return;
    }

    if (!draft) {
      router.replace("/create");
    }
  }, [authReady, draft, router]);

  if (!authReady || !draft) {
    return (
      <main className="min-h-screen bg-[#fdfdfd]">
        <Sidebar />

        <section className="ml-0 flex min-h-screen items-center justify-center px-6 md:ml-[88px]">
          <p className="font-serif text-xl text-[#91867d]">
            Preparing your piece...
          </p>
        </section>
      </main>
    );
  }

  const usedPages = draft.pages.filter((page) => {
    const text = page.content.trim();
    return text.length > 0 && text !== PLACEHOLDER;
  });

  const combinedContent = usedPages
    .map((page) => page.content.trim())
    .join("\n\n");

  const buildPageDesign = (page: DraftPage): PostDesign => {
    const font = fonts.find((item) => item.id === page.fontId);

    return {
      size: (SIZE_TO_ENUM[page.size] ?? "portrait") as PostDesign["size"],
      backgroundType: page.uploadedImage ? "image" : "color",
      backgroundColor: page.background || "#F5EEE4",
      backgroundUrl: page.uploadedImage,
      textColor: page.textColor || "#4B3828",
      fontFamily: font?.family ?? "serif",
      fontSize: 18,
      alignment: page.alignment ?? "center",
      verticalAlign: page.verticalAlign ?? "center",
      filter: FILTERS[page.filterId] ?? "none",
      stickers: page.sticker
        ? [{ id: page.sticker, x: 78, y: 82, scale: 1, rotation: 0 }]
        : [],
    };
  };

  const postPages = usedPages.map((page) => ({
    content: page.content.trim(),
    design: buildPageDesign(page),
  }));

  const handlePublish = async () => {
    setError("");

    if (!combinedContent) {
      setError("Your piece is empty. Go back and write some words first.");
      return;
    }

    try {
      setPublishing(true);

      const data = await apiFetch<{ success: boolean; data: PostData }>(
        "/posts",
        {
          method: "POST",
          body: JSON.stringify({
            title: usedPages[0].content.split("\n")[0].slice(0, 80),
            content: combinedContent,
            mood,
            type,
            design: buildPageDesign(usedPages[0]),
            pages: postPages,
          }),
        },
        true
      );

      sessionStorage.removeItem("irshaad-post-draft");

      router.push(`/mood/${mood}`);
    } catch (err) {
      console.error("Failed to publish:", err);

      if (err instanceof Error && (err as { status?: number }).status === 401) {
        clearSession();
        router.replace("/login");
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Failed to publish your piece. Please try again."
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fdfdfd] text-[#292521]">
      <Sidebar />

      <section className="ml-0 min-h-screen px-6 pb-24 pt-8 md:ml-[88px] md:px-12 lg:px-16">
        <div className="mx-auto max-w-3xl">

          <button
            type="button"
            onClick={() => router.back()}
            className="mb-8 flex items-center gap-1.5 text-sm text-[#91867d] transition hover:text-[#4b3b32]"
          >
            <ArrowLeft size={15} />
            Back to editor
          </button>

          {/* HEADING */}
          <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-[#91867d]">
            Almost there
          </p>

          <h1 className="font-serif text-5xl leading-[0.95] tracking-tight md:text-6xl">
            How does this
            <br />
            <span className="italic text-[#81736a]">feel?</span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-7 text-[#766d66]">
            Pick the mood and the kind of piece you created. This is what will
            live at the top of your post.
          </p>

          {/* PREVIEW */}
          <div className="mt-10 rounded-[24px] border border-[#d8cec4] bg-[#f5eee7] p-6">
            <p className="mb-3 text-[9px] uppercase tracking-[0.3em] text-[#91867d]">
              Preview
            </p>

            <p className="whitespace-pre-line font-serif text-2xl leading-[1.6] text-[#403832]">
              {combinedContent || "(empty piece)"}
            </p>

            <p className="mt-4 text-xs text-[#91867d]">
              {draft.pages.length} page{draft.pages.length > 1 ? "s" : ""} ·{" "}
              {type}
            </p>
          </div>

          {/* MOOD SELECTOR */}
          <div className="mt-12">
            <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-[#91867d]">
              Choose a mood
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {MOODS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMood(option.value)}
                  className={`group flex min-h-[90px] flex-col items-center justify-center gap-2 rounded-[22px] border p-4 transition duration-300 hover:-translate-y-0.5 ${
                    mood === option.value
                      ? "border-[#4b3b32] bg-[#4b3b32] text-[#f5efe7] shadow-lg"
                      : "border-[#d8cec4] bg-[#faf6f1] text-[#4b3b32] hover:border-[#b3a598]"
                  }`}
                >
                  <span className="text-2xl">{option.emoji}</span>
                  <span className="text-xs font-medium">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* TYPE SELECTOR */}
          <div className="mt-12">
            <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-[#91867d]">
              What kind of piece is this?
            </p>

            <div className="flex flex-wrap gap-3">
              {POST_TYPES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setType(option.value)}
                  className={`rounded-full border px-6 py-3 text-sm transition duration-300 ${
                    type === option.value
                      ? "border-[#4b3b32] bg-[#4b3b32] text-[#f5efe7]"
                      : "border-[#d8cec4] bg-[#faf6f1] text-[#4b3b32] hover:border-[#b3a598]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <p className="mt-8 rounded-2xl bg-[#f4e3de] px-4 py-2.5 text-sm leading-5 text-[#7b4037]">
              {error}
            </p>
          )}

          {/* PUBLISH */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing}
            className="mt-10 flex w-full items-center justify-center gap-3 rounded-full bg-[#4b3b32] px-6 py-4 text-sm text-[#f5efe7] transition duration-300 hover:bg-[#5c493e] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {publishing ? (
              "Sharing your words..."
            ) : (
              <>
                <Heart size={16} strokeWidth={1.7} />
                Publish your piece
              </>
            )}
          </button>

        </div>
      </section>
    </main>
  );
}