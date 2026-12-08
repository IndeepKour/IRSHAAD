"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Heart, Layers, MessageSquare } from "lucide-react";
import CommentsModal from "@/components/CommentsModal";
import PostViewer, { type ViewerPage } from "@/components/PostViewer";
import {
  apiFetch,
  getToken,
  mediaUrl,
  type PostDesign,
  type PostPage,
} from "@/lib/api";

type ShayariCardProps = {
  postId?: string;
  content: string;
  author: string;
  authorUsername?: string;
  type?: "shayari" | "quote" | "poem";
  mood?: string;
  design?: PostDesign;
  pages?: PostPage[];
  initialLikes?: number;
  initialCommentsCount?: number;
  initialLiked?: boolean;
  onLikeChange?: (postId: string, liked: boolean, likes: number) => void;
  onCommentsChange?: (postId: string, count: number) => void;
};

const MOOD_LABELS: Record<string, string> = {
  sad: "Sad",
  happy: "Happy",
  love: "Love",
  lonely: "Lonely",
  motivational: "Motivational",
  friendship: "Friendship",
  life: "Life",
  other: "Yaadein",
};

const VERTICAL_ALIGN_STYLE: Record<string, string> = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
};

function readableTextColor(background: string): string {
  const hex = background.replace("#", "");

  if (hex.length !== 6) return "#49382F";

  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.55 ? "#49382F" : "#F5EEE4";
}

function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");

  if (clean.length !== 6) return hex;

  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");

  return `#${clean}${a}`;
}

export default function ShayariCard({
  postId,
  content,
  author,
  authorUsername: authorHandle,
  type = "shayari",
  mood,
  design,
  pages,
  initialLikes = 0,
  initialCommentsCount = 0,
  initialLiked = false,
  onLikeChange,
  onCommentsChange,
}: ShayariCardProps) {
  const router = useRouter();

  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [commentsCount, setCommentsCount] = useState(initialCommentsCount);
  const [liking, setLiking] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const handleLike = async () => {
    if (!postId || liking) return;

    if (!getToken()) {
      router.push("/login");
      return;
    }

    const nextLiked = !liked;
    const nextLikes = Math.max(0, likes + (nextLiked ? 1 : -1));

    // Optimistic update keeps the card responsive
    setLiked(nextLiked);
    setLikes(nextLikes);
    setLiking(true);

    try {
      await apiFetch(
        `/likes/${postId}`,
        { method: nextLiked ? "POST" : "DELETE" },
        true
      );

      onLikeChange?.(postId, nextLiked, nextLikes);
    } catch (error) {
      const status = (error as { status?: number }).status;

      if (status === 401) {
        router.push("/login");
        return;
      }

      // A duplicate like means the current state is already correct
      if (status !== 400) {
        setLiked(!nextLiked);
        setLikes(likes);
      }
    } finally {
      setLiking(false);
    }
  };

  const handleCommentsCount = useCallback(
    (count: number) => {
      setCommentsCount(count);

      if (postId) {
        onCommentsChange?.(postId, count);
      }
    },
    [postId, onCommentsChange]
  );

  const cardPages: ViewerPage[] =
    pages && pages.length > 0
      ? pages.map((page) => ({
          content: page.content,
          design: page.design,
        }))
      : [{ content, design }];

  const firstPage = cardPages[0];
  const firstDesign = firstPage.design ?? design ?? {};
  const isMultiPage = cardPages.length > 1;

  const isImage =
    firstDesign.backgroundType === "image" && Boolean(firstDesign.backgroundUrl);

  const solidBackground = firstDesign.backgroundColor || "#F5EEE4";
  const backgroundColor = withAlpha(solidBackground, 0.78);
  const textColor = firstDesign.textColor || readableTextColor(solidBackground);

  const contentStyle: React.CSSProperties = {
    color: textColor,
    textAlign:
      firstDesign.alignment && firstDesign.alignment !== "center"
        ? firstDesign.alignment
        : "center",
    fontSize: firstDesign.fontSize ?? undefined,
    fontFamily:
      firstDesign.fontFamily && firstDesign.fontFamily !== "serif"
        ? firstDesign.fontFamily
        : undefined,
  };

  const stickers = (firstDesign.stickers ?? []) as Array<{
    id: string;
    x?: number;
    y?: number;
    scale?: number;
    rotation?: number;
  }>;

  const openViewer = (index = 0) => {
    setViewerIndex(index);
    setViewerOpen(true);
  };

  return (
    <>
      <article
        onClick={() => openViewer(0)}
        className="
          group
          relative
          mb-3
          flex
          min-h-[420px]
          flex-col
          break-inside-avoid
          cursor-pointer
          overflow-hidden
          rounded-[26px]
          border
          border-white/60
          bg-white/35
          shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_4px_18px_rgba(91,61,43,0.08)]
          outline-none
          transition-all
          duration-500
          hover:-translate-y-1.5
          hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_22px_50px_rgba(91,61,43,0.18)]
          focus-visible:ring-2
          focus-visible:ring-[#8B674F]/50
          focus-visible:ring-offset-2
          focus-visible:ring-offset-[#f6efe8]
        "
        style={
          {
            backgroundColor,
            backgroundImage: isImage
              ? `url(${mediaUrl(firstDesign.backgroundUrl)})`
              : undefined,
            backgroundSize: isImage ? "cover" : undefined,
            backgroundPosition: isImage ? "center" : undefined,
          } as React.CSSProperties
        }
      >
        {/* SOFT GLOW + PAPER SHEEN */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_0%,rgba(255,255,255,0.85),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/45 via-white/0 to-black/[0.05]" />
        <div className="irshaad-grain pointer-events-none absolute inset-0 opacity-25" />

        {/* INNER BORDER */}
        <div className="pointer-events-none absolute inset-2 rounded-[20px] border border-white/45" />

        {/* TOP ROW */}
        <div className="relative flex items-center justify-between gap-2 px-3.5 pt-3">
          <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-white/70 bg-white/65 py-[3px] pl-[3px] pr-2 shadow-sm backdrop-blur-md">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/80 text-[8px] text-[#8B674F]">
              ✦
            </span>

            {authorHandle ? (
              <Link
                href={`/u/${authorHandle}`}
                onClick={(event) => event.stopPropagation()}
                className="min-w-0 truncate text-[11px] font-medium text-[#49382F] transition hover:text-[#814B4B]"
              >
                {author}
              </Link>
            ) : (
              <span className="min-w-0 truncate text-[11px] font-medium text-[#49382F]">
                {author}
              </span>
            )}
          </div>

          {isMultiPage ? (
            <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/70 bg-white/60 px-1.5 py-0.5 text-[9px] font-medium text-[#6B4A36] shadow-sm backdrop-blur-md">
              <Layers size={9} strokeWidth={1.9} />
              1/{cardPages.length}
            </span>
          ) : (
            <span className="shrink-0 rounded-full border border-white/60 bg-white/45 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.14em] text-[#7A5B45] backdrop-blur-md">
              {MOOD_LABELS[mood ?? ""] ?? "Shayari"}
            </span>
          )}
        </div>

        {/* SHAYARI */}
        <div
          className="relative flex flex-1 justify-center px-6 pb-2 pt-1"
          style={{
            alignItems:
              VERTICAL_ALIGN_STYLE[firstDesign.verticalAlign ?? "center"] ??
              "center",
          }}
        >
          <span
            className="pointer-events-none absolute left-4 top-0 font-serif text-[38px] leading-none opacity-20 transition-opacity duration-500 group-hover:opacity-10"
            style={{ color: textColor }}
          >
            “
          </span>

          <div className="relative w-full transition-all duration-500 group-hover:scale-[0.985] group-hover:blur-[1.4px] group-hover:opacity-55">
            <p
              className="whitespace-pre-line [overflow-wrap:anywhere] text-center font-serif text-[17px] leading-[1.9] tracking-[0.01em]"
              style={contentStyle}
            >
              {firstPage.content}
            </p>

            {stickers.map((sticker, stickerIndex) => (
              <span
                key={`${sticker.id}-${stickerIndex}`}
                className="pointer-events-none absolute select-none text-2xl"
                style={{
                  left: `${sticker.x ?? 80}%`,
                  top: `${sticker.y ?? 88}%`,
                  transform: `translate(-50%, -50%) scale(${sticker.scale ?? 1}) rotate(${
                    sticker.rotation ?? 0
                  }deg)`,
                }}
              >
                {sticker.id}
              </span>
            ))}
          </div>

          {/* OPEN HINT */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100">
            <span className="flex items-center gap-1.5 rounded-full border border-white/80 bg-white/80 px-3.5 py-2 text-[10px] font-medium tracking-[0.12em] text-[#4B3828] shadow-[0_10px_28px_rgba(91,61,43,0.22)] backdrop-blur-md">
              <BookOpen size={13} strokeWidth={1.8} />
              {isMultiPage ? "Read all pages" : "Read"}
            </span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="relative flex items-center justify-between gap-2 px-4 pb-4">
          <div className="flex items-center gap-1.5">
            {isMultiPage ? (
              cardPages.map((_, pageIndex) => (
                <button
                  key={pageIndex}
                  type="button"
                  aria-label={`Open page ${pageIndex + 1}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    openViewer(pageIndex);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    pageIndex === 0
                      ? "w-5 bg-[#4B3828]/80"
                      : "w-1.5 bg-[#4B3828]/25 hover:bg-[#4B3828]/45"
                  }`}
                />
              ))
            ) : (
              <span className="text-[8px] uppercase tracking-[0.2em] text-[#7A5B45]/70">
                {type}
              </span>
            )}

            <button
              type="button"
              aria-label={`Read ${isMultiPage ? `all ${cardPages.length} pages` : "this shayari"}`}
              onClick={(event) => {
                event.stopPropagation();
                openViewer(0);
              }}
              className="ml-1 flex items-center gap-1 rounded-full border border-white/60 bg-white/40 px-2 py-0.5 text-[8px] uppercase tracking-[0.16em] text-[#6B4A36] backdrop-blur-md transition hover:bg-white/70"
            >
              <BookOpen size={10} strokeWidth={1.8} />
              Read
            </button>
          </div>

          <div
            onClick={(event) => event.stopPropagation()}
            className="
              flex
              items-center
              gap-1
              rounded-full
              border
              border-white/80
              bg-white/70
              p-1
              shadow-[0_6px_22px_rgba(91,61,43,0.16)]
              backdrop-blur-md
              transition-all
              duration-300
              md:translate-y-2
              md:opacity-0
              md:group-hover:translate-y-0
              md:group-hover:opacity-100
            "
          >
            {/* LIKE */}
            <button
              type="button"
              aria-label={liked ? "Unlike" : "Like"}
              aria-pressed={liked}
              onClick={handleLike}
              disabled={!postId || liking}
              className={`
                flex
                h-6
                shrink-0
                items-center
                justify-center
                gap-1
                rounded-full
                px-1.5
                transition-all
                duration-200
                hover:scale-105
                disabled:cursor-default
                ${
                  liked
                    ? "bg-[#F9E3E1] text-[#D64545]"
                    : "text-[#49382F] hover:bg-[#F1DDD7] hover:text-[#814B4B]"
                }
              `}
            >
              <Heart
                size={14}
                strokeWidth={1.8}
                fill={liked ? "currentColor" : "none"}
              />
              <span className="text-[10px] leading-none">{likes}</span>
            </button>

            {/* COMMENT */}
            <button
              type="button"
              aria-label="Comments"
              onClick={() => postId && setCommentsOpen(true)}
              disabled={!postId}
              className="
                flex
                h-6
                shrink-0
                items-center
                justify-center
                gap-1
                rounded-full
                px-1.5
                text-[#49382F]
                transition-all
                duration-200
                hover:scale-105
                hover:bg-white/80
                hover:text-[#3F3028]
                disabled:cursor-default
              "
            >
              <MessageSquare size={14} strokeWidth={1.8} />
              <span className="text-[10px] leading-none">{commentsCount}</span>
            </button>
          </div>
        </div>
      </article>

      {postId && (
        <CommentsModal
          postId={postId}
          open={commentsOpen}
          onClose={() => setCommentsOpen(false)}
          onCountChange={handleCommentsCount}
        />
      )}

      <PostViewer
        open={viewerOpen}
        pages={cardPages}
        initialIndex={viewerIndex}
        author={author}
        authorUsername={authorHandle}
        mood={mood}
        type={type}
        onClose={() => setViewerOpen(false)}
      />
    </>
  );
}
