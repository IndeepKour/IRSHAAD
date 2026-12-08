"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { mediaUrl, type PostDesign } from "@/lib/api";
import { splitTextToFit } from "@/lib/textFit";

export type ViewerPage = {
  content: string;
  design?: PostDesign;
  /** Continuation pages hide the sticker so it is not repeated. */
  showSticker?: boolean;
};

type PostViewerProps = {
  open: boolean;
  pages: ViewerPage[];
  initialIndex?: number;
  author: string;
  authorUsername?: string;
  mood?: string;
  type?: string;
  onClose: () => void;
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

const SIZE_CLASS: Record<string, string> = {
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  tall: "aspect-[3/4]",
  story: "aspect-[9/16]",
  landscape: "aspect-[4/3]",
};

const SIZE_RATIO: Record<string, number> = {
  square: 1,
  portrait: 0.8,
  tall: 0.75,
  story: 0.5625,
  landscape: 4 / 3,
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

export default function PostViewer({
  open,
  pages,
  initialIndex = 0,
  author,
  authorUsername,
  mood,
  type = "shayari",
  onClose,
}: PostViewerProps) {
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [cardWidth, setCardWidth] = useState(0);
  const startX = useRef<number | null>(null);
  const cardAreaRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;

    const element = cardAreaRef.current;

    if (!element) return;

    const measure = () => {
      setCardWidth(Math.min(400, element.clientWidth));
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => observer.disconnect();
  }, [open]);

  /**
   * Auto-flow long verses onto extra reader pages. Stored posts can still hold
   * a single long `content` string; this makes sure the words always stay
   * inside the card frame instead of being clipped or spilling out.
   */
  const layout = useMemo(() => {
    if (!open || cardWidth <= 0) {
      return {
        pages,
        starts: pages.map((_, pageIndex) => pageIndex),
      };
    }

    const result: ViewerPage[] = [];
    const starts: number[] = [];

    pages.forEach((source) => {
      const design = source.design ?? {};
      const ratio = SIZE_RATIO[design.size ?? "portrait"] ?? 0.8;
      const cardHeight = cardWidth / ratio;
      const innerWidth = cardWidth * 0.76;
      const innerHeight = Math.max(80, cardHeight - cardWidth * 0.28);
      const fontSize = design.fontSize
        ? Math.round(design.fontSize * 1.35)
        : 24;

      const chunks = splitTextToFit(source.content, {
        width: innerWidth,
        height: innerHeight,
        fontFamily: design.fontFamily || "Georgia, serif",
        fontSize: `${fontSize}px`,
        lineHeight: "1.9",
        letterSpacing: "0.01em",
      });

      starts.push(result.length);

      chunks.forEach((content, chunkIndex) => {
        result.push({
          content,
          design: source.design,
          showSticker: chunkIndex === 0,
        });
      });
    });

    return { pages: result, starts };
    // `pages` is stable for the lifetime of one open reader.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, cardWidth, pages]);

  useEffect(() => {
    if (!open) {
      openedRef.current = false;
      return;
    }

    if (openedRef.current || cardWidth <= 0) return;

    const sourceIndex = Math.min(
      Math.max(initialIndex, 0),
      Math.max(layout.starts.length - 1, 0)
    );
    const target = layout.starts[sourceIndex] ?? 0;

    setIndex(Math.min(target, Math.max(layout.pages.length - 1, 0)));
    openedRef.current = true;
  }, [open, initialIndex, cardWidth, layout]);

  const go = (next: number, dir: "left" | "right") => {
    if (next < 0 || next >= layout.pages.length) return;
    setDirection(dir);
    setIndex(next);
  };

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(index + 1, "right");
      if (event.key === "ArrowLeft") go(index - 1, "left");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, layout.pages.length, onClose]);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!mounted || !open || pages.length === 0) return null;

  const viewPages = layout.pages;
  const page = viewPages[index] ?? viewPages[0];
  const design = page.design ?? {};
  const isImage =
    design.backgroundType === "image" && Boolean(design.backgroundUrl);
  const background = design.backgroundColor || "#F5EEE4";
  const textColor = design.textColor || readableTextColor(background);
  const stickers = (design.stickers ?? []) as Array<{
    id: string;
    x?: number;
    y?: number;
    scale?: number;
    rotation?: number;
  }>;

  const contentStyle: React.CSSProperties = {
    color: textColor,
    textAlign:
      design.alignment && design.alignment !== "center"
        ? design.alignment
        : "center",
    fontFamily: design.fontFamily || "Georgia, serif",
    fontSize: design.fontSize ? `${Math.round(design.fontSize * 1.35)}px` : "24px",
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#170f09]/70 px-4 py-6 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
      aria-label={`${author}'s ${type}`}
    >
      {/* Backdrop click target */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />

      <div className="relative flex h-full w-full max-w-[460px] flex-col items-center justify-center gap-5">
        {/* AUTHOR ROW */}
        <div className="flex w-full items-center justify-between px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/20 text-xs font-medium text-[#F6EDE3] backdrop-blur-md">
              {author.trim().charAt(0).toUpperCase() || "✦"}
            </span>

            <div className="min-w-0">
              {authorUsername ? (
                <Link
                  href={`/u/${authorUsername}`}
                  className="block truncate text-sm font-medium text-[#F6EDE3] transition hover:text-white"
                >
                  {author}
                </Link>
              ) : (
                <p className="truncate text-sm font-medium text-[#F6EDE3]">
                  {author}
                </p>
              )}

              <p className="text-[10px] uppercase tracking-[0.22em] text-[#D9C4AE]/70">
                {MOOD_LABELS[mood ?? ""] ?? "Shayari"} · {type}
              </p>
            </div>
          </div>

          {viewPages.length > 1 && (
            <span className="shrink-0 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] tracking-[0.18em] text-[#F6EDE3] backdrop-blur-md">
              {index + 1} / {viewPages.length}
            </span>
          )}
        </div>

        {/* CARD + ARROWS */}
        <div
          ref={cardAreaRef}
          className="relative flex w-full items-center justify-center"
        >
          {viewPages.length > 1 && (
            <button
              type="button"
              aria-label="Previous page"
              disabled={index === 0}
              onClick={() => go(index - 1, "left")}
              className="absolute -left-2 z-10 hidden h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#F6EDE3] backdrop-blur-md transition hover:bg-white/20 disabled:opacity-25 sm:-left-14 sm:flex"
            >
              <ChevronLeft size={18} />
            </button>
          )}

          <div
            key={index}
            onPointerDown={(event) => {
              startX.current = event.clientX;
            }}
            onPointerUp={(event) => {
              if (startX.current === null) return;

              const delta = event.clientX - startX.current;
              startX.current = null;

              if (delta < -45) go(index + 1, "right");
              if (delta > 45) go(index - 1, "left");
            }}
            onPointerCancel={() => {
              startX.current = null;
            }}
            className={`irshaad-page-${direction} relative w-full max-w-[400px] touch-pan-y select-none overflow-hidden rounded-[30px] border border-white/50 shadow-[0_40px_120px_rgba(20,10,4,0.55)] ${
              SIZE_CLASS[design.size ?? "portrait"] ?? "aspect-[4/5]"
            }`}
            style={{
              backgroundColor: background,
              backgroundImage: isImage
                ? `url(${mediaUrl(design.backgroundUrl)})`
                : undefined,
              backgroundSize: isImage ? "cover" : undefined,
              backgroundPosition: isImage ? "center" : undefined,
              filter:
                design.filter && design.filter !== "none"
                  ? design.filter
                  : undefined,
            }}
          >
            {/* PAPER SHEEN + GRAIN */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/45 via-transparent to-black/[0.06]" />
            <div className="irshaad-grain pointer-events-none absolute inset-0 opacity-[0.35]" />
            <div className="pointer-events-none absolute inset-2.5 rounded-[24px] border border-white/40" />

            {/* QUOTE MARK */}
            <span
              className="pointer-events-none absolute left-6 top-4 font-serif text-[54px] leading-none opacity-25"
              style={{ color: textColor }}
            >
              “
            </span>

            {/* TEXT */}
            <div
              className="relative flex h-full w-full justify-center px-[12%] py-[14%]"
              style={{
                alignItems:
                  VERTICAL_ALIGN_STYLE[design.verticalAlign ?? "center"] ??
                  "center",
              }}
            >
              <p
                                className="w-full whitespace-pre-line [overflow-wrap:anywhere] leading-[1.9] tracking-[0.01em]"
                style={contentStyle}
              >
                {page.content}
              </p>
            </div>

            {/* STICKERS */}
            {page.showSticker !== false &&
              stickers.map((sticker, stickerIndex) => (
                <span
                  key={`${sticker.id}-${stickerIndex}`}
                  className="pointer-events-none absolute select-none text-3xl"
                  style={{
                    left: `${sticker.x ?? 78}%`,
                    top: `${sticker.y ?? 82}%`,
                    transform: `translate(-50%, -50%) scale(${
                      sticker.scale ?? 1
                    }) rotate(${sticker.rotation ?? 0}deg)`,
                  }}
                >
                  {sticker.id}
                </span>
              ))}
          </div>

          {viewPages.length > 1 && (
            <button
              type="button"
              aria-label="Next page"
              disabled={index === viewPages.length - 1}
              onClick={() => go(index + 1, "right")}
              className="absolute -right-2 z-10 hidden h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#F6EDE3] backdrop-blur-md transition hover:bg-white/20 disabled:opacity-25 sm:-right-14 sm:flex"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>

        {/* BOTTOM CONTROLS */}
        <div className="flex flex-col items-center gap-4">
          {viewPages.length > 1 && (
            <div className="flex items-center gap-2">
              {viewPages.map((item, dotIndex) => (
                <button
                  key={dotIndex}
                  type="button"
                  aria-label={`Go to page ${dotIndex + 1}`}
                  aria-current={dotIndex === index}
                  onClick={() => go(dotIndex, dotIndex > index ? "right" : "left")}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    dotIndex === index
                      ? "w-6 bg-[#F6EDE3]"
                      : "w-1.5 bg-[#F6EDE3]/35 hover:bg-[#F6EDE3]/60"
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-[#F6EDE3] shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md transition hover:scale-105 hover:bg-white/20"
          >
            <X size={19} strokeWidth={1.8} />
          </button>

          {viewPages.length > 1 && (
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#F6EDE3]/45">
              Swipe to read
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
