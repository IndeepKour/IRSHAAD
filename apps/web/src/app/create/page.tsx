"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Maximize2,
  Palette,
  Plus,
  SlidersHorizontal,
  SmilePlus,
  Type,
  Upload,
  X,
} from "lucide-react";

import { fonts } from "@/app/create/fonts";
import { colors } from "@/app/create/colors";
import { templates } from "@/app/create/templates";
import { stickers } from "@/app/create/stickers";
import {
  getToken,
  mediaUrl,
  readFileAsDataUrl,
  uploadImage,
} from "@/lib/api";
import {
  splitTextToFit,
  textFitStyleFromElement,
} from "@/lib/textFit";

/* =========================================================
   TYPES
========================================================= */

type Tool =
  | "background"
  | "type"
  | "fonts"
  | "filters"
  | "size"
  | "stickers";

type BackgroundMode =
  | "main"
  | "templates"
  | "colors"
  | "upload";

type SizeType =
  | "small"
  | "medium"
  | "large"
  | "extra-large";

type TextAlignment = "left" | "center" | "right";
type VerticalAlignment = "top" | "center" | "bottom";

type PageData = {
  id: number;
  content: string;
  background: string;
  uploadedImage: string | null;
  fontId: string;
  filterId: string;
  size: SizeType;
  sticker: string | null;
  textColor: string;
  alignment: TextAlignment;
  verticalAlign: VerticalAlignment;
};

/* =========================================================
   CONSTANTS
========================================================= */

const MAX_PAGES = 3;

const sizes: {
  id: SizeType;
  label: string;
  height: number;
}[] = [
  { id: "small", label: "Small", height: 300 },
  { id: "medium", label: "Medium", height: 400 },
  { id: "large", label: "Large", height: 500 },
  { id: "extra-large", label: "Extra Large", height: 580 },
];

const filters = [
  { id: "original", name: "Original", filter: "none" },
  { id: "soft", name: "Soft", filter: "brightness(1.05) saturate(.8)" },
  { id: "warm", name: "Warm", filter: "sepia(.15) saturate(1.1)" },
  { id: "moody", name: "Moody", filter: "brightness(.82) saturate(.8)" },
  { id: "fade", name: "Fade", filter: "contrast(.85) brightness(1.08)" },
  { id: "muted", name: "Muted", filter: "saturate(.55)" },
  { id: "contrast", name: "Contrast", filter: "contrast(1.15)" },
  { id: "dreamy", name: "Dreamy", filter: "brightness(1.06) contrast(.88) saturate(.75)" },
];

/* =========================================================
   TOOLS
========================================================= */

const tools: {
  id: Tool;
  label: string;
  icon: ReactNode;
}[] = [
  { id: "background", label: "Background", icon: <Palette size={22} /> },
  { id: "type", label: "Type", icon: <Type size={22} /> },
  { id: "fonts", label: "Fonts", icon: <Type size={22} /> },
  { id: "filters", label: "Filters", icon: <SlidersHorizontal size={22} /> },
  { id: "size", label: "Size", icon: <Maximize2 size={22} /> },
  { id: "stickers", label: "Stickers", icon: <SmilePlus size={22} /> },
];



/* =========================================================
   INITIAL PAGE
========================================================= */

const createPage = (id: number): PageData => ({
  id,
  content: "Type your words here...",
  background: "#FFFFFF",
  uploadedImage: null,
  fontId: fonts[0]?.id ?? "playfair",
  filterId: "original",
  size: "medium",
  sticker: null,
  textColor: "#4B3828",
  alignment: "center",
  verticalAlign: "center",
});

const VERTICAL_ALIGN_STYLE: Record<VerticalAlignment, string> = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
};

const HORIZONTAL_ALIGN_STYLE: Record<TextAlignment, string> = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

function placeCaretAtEnd(element: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);

  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

/* =========================================================
   PAGE
========================================================= */

export default function CreatePage() {
  const router = useRouter();

  const [pages, setPages] = useState<PageData[]>([createPage(1)]);
  const [currentPage, setCurrentPage] = useState(0);
  const [activeTool, setActiveTool] = useState<Tool>("background");
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>("main");
  const [templateOffset, setTemplateOffset] = useState(0);
  const [colorOffset, setColorOffset] = useState(0);
  const [fontOffset, setFontOffset] = useState(0);
  const [filterOffset, setFilterOffset] = useState(0);
  const [stickerOffset, setStickerOffset] = useState(0);
  const [imageUploading, setImageUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const desktopTextRef = useRef<HTMLDivElement>(null);
  const mobileTextRef = useRef<HTMLDivElement>(null);
  const nextPageIdRef = useRef(2);
  const activeInputRef = useRef<"desktop" | "mobile">("desktop");
  const caretToEndRef = useRef(false);

  const page = pages[currentPage];

  const selectedFont = fonts.find((font) => font.id === page.fontId) ?? fonts[0];
  const selectedFilter = filters.find((filter) => filter.id === page.filterId) ?? filters[0];
  const selectedSize = sizes.find((size) => size.id === page.size) ?? sizes[1];

  const updatePage = (updates: Partial<PageData>) => {
    setPages((previous) =>
      previous.map((item, index) =>
        index === currentPage ? { ...item, ...updates } : item
      )
    );
  };

  /**
   * Backspace/Delete on a card with no words should do nothing. Without this
   * guard the browser deletes the last text node inside the contentEditable,
   * which React cannot reconcile, and the editor crashes.
   */
  const handleTextKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Backspace" && event.key !== "Delete") return;

    const text = event.currentTarget.textContent ?? "";

    if (text.trim().length === 0) {
      event.preventDefault();
    }
  };

  const selectTool = (tool: Tool) => {
    setActiveTool(tool);
    setBackgroundMode("main");
    setTemplateOffset(0);
    setColorOffset(0);
    setFontOffset(0);
    setFilterOffset(0);
    setStickerOffset(0);
  };

  const addPage = () => {
    if (pages.length >= MAX_PAGES) return;
    const newPage = createPage(nextPageIdRef.current++);
    setPages((previous) => [...previous, newPage]);
    setCurrentPage(pages.length);
  };

  const removePage = (index: number) => {
    if (pages.length === 1) return;
    setPages((previous) => previous.filter((_, pageIndex) => pageIndex !== index));
    setCurrentPage((previous) => Math.min(previous, pages.length - 2));
  };

  /**
   * When a page is full, flow the overflow onto the next page automatically.
   * This keeps every card inside its frame instead of letting the words spill
   * over the edges of the fixed-height canvas.
   */
  const handleTextInput = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return;

    const element = ref.current;
    activeInputRef.current = ref === desktopTextRef ? "desktop" : "mobile";

    const raw = element.innerText;
    const style = textFitStyleFromElement(element);
    const chunks =
      style.width > 0 && style.height > 0
        ? splitTextToFit(raw, style)
        : [raw];

    if (chunks.length <= 1) {
      updatePage({ content: raw });
      return;
    }

    const isLastPage = currentPage === pages.length - 1;

    if (!isLastPage || pages.length >= MAX_PAGES) {
      // No room for a new page: keep the words, the frame clips them.
      updatePage({ content: raw });
      return;
    }

    const slots = MAX_PAGES - currentPage;
    const kept = chunks.slice(0, slots);
    const overflow = chunks.slice(slots);

    if (overflow.length > 0) {
      // Preserve every word even if the extra text needs more than 3 cards.
      kept[kept.length - 1] = `${kept[kept.length - 1]}\n${overflow.join("\n")}`;
    }

    const updated = [...pages];
    updated[currentPage] = { ...page, content: kept[0] };

    for (let index = 1; index < kept.length; index += 1) {
      updated.push({
        ...page,
        id: nextPageIdRef.current++,
        content: kept[index],
        sticker: null,
      });
    }

    setPages(updated);
    setCurrentPage(currentPage + 1);
    caretToEndRef.current = true;
  };

  const normalizePagesForSave = (): PageData[] => {
    const isDesktop = window.innerWidth >= 851;
    const cardElement = isDesktop
      ? desktopTextRef.current
      : mobileTextRef.current;

    if (!cardElement) return pages;

    const computed = window.getComputedStyle(cardElement);
    const number = (value: string) => Number.parseFloat(value) || 0;
    const usableWidth =
      cardElement.clientWidth -
      number(computed.paddingLeft) -
      number(computed.paddingRight);
    const verticalPadding =
      number(computed.paddingTop) + number(computed.paddingBottom);

    const heights: Record<SizeType, number> = isDesktop
      ? { small: 300, medium: 400, large: 500, "extra-large": 580 }
      : { small: 260, medium: 330, large: 390, "extra-large": 440 };

    const normalized: PageData[] = [];

    for (const item of pages) {
      if (!item.content.trim() || item.content === "Type your words here...") {
        normalized.push(item);
        continue;
      }

      const font = fonts.find((entry) => entry.id === item.fontId);
      const chunks = splitTextToFit(item.content, {
        width: usableWidth,
        height: heights[item.size] - verticalPadding,
        fontFamily: font?.family ?? "serif",
        fontSize: computed.fontSize,
        fontWeight: computed.fontWeight,
        fontStyle: computed.fontStyle,
        lineHeight: computed.lineHeight,
        letterSpacing: computed.letterSpacing,
      });

      const available = MAX_PAGES - normalized.length;

      if (available <= 0) {
        // All three cards are used. Keep the remaining words on the last card
        // so nothing is lost; the reader paginates them when it opens.
        const last = normalized[normalized.length - 1];
        last.content = `${last.content}\n${item.content}`;
        continue;
      }

      const kept = chunks.slice(0, available);
      const overflow = chunks.slice(available);

      if (overflow.length > 0) {
        kept[kept.length - 1] = `${kept[kept.length - 1]}\n${overflow.join(
          "\n"
        )}`;
      }

      kept.forEach((content, index) => {
        normalized.push({
          ...item,
          id: index === 0 ? item.id : nextPageIdRef.current++,
          content,
          sticker: index === 0 ? item.sticker : null,
        });
      });
    }

    return normalized;
  };

  const handleSaveChanges = () => {
    const normalizedPages = normalizePagesForSave();
    setPages(normalizedPages);

    sessionStorage.setItem(
      "irshaad-post-draft",
      JSON.stringify({
        pages: normalizedPages,
      })
    );

    router.push("/create/mood");
  };

  useEffect(() => {
    // The cards are uncontrolled on purpose: their text is written through the
    // DOM below, never as React children. Writing React children into a
    // contentEditable breaks when the browser deletes the text node (for
    // example, clearing the card and pressing Backspace again), which used to
    // crash the editor.
    const syncText = (element: HTMLDivElement | null) => {
      if (!element) return;

      // Never rewrite the card the person is typing in; the DOM is already
      // the source of truth there.
      if (element === document.activeElement) return;

      if (element.innerText !== page.content) {
        element.innerText = page.content;
      }
    };

    syncText(desktopTextRef.current);
    syncText(mobileTextRef.current);

    if (caretToEndRef.current) {
      caretToEndRef.current = false;

      const element =
        activeInputRef.current === "desktop"
          ? desktopTextRef.current
          : mobileTextRef.current;

      if (element) {
        element.focus();
        placeCaretAtEnd(element);
      }
    }
  }, [currentPage, page.id, page.content]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!getToken()) {
      router.push("/login");
      return;
    }

    try {
      setUploadError("");
      setImageUploading(true);

      const dataUrl = await readFileAsDataUrl(file);
      const url = await uploadImage(dataUrl);

      updatePage({ uploadedImage: url });
      setBackgroundMode("upload");
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Could not upload the image. Please try again."
      );
    } finally {
      setImageUploading(false);
    }
  };

  const cardBackground = page.uploadedImage
    ? {
        backgroundImage: `url(${mediaUrl(page.uploadedImage)})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { background: page.background };

  return (
    <main className="h-[100dvh] min-[851px]:h-screen w-full overflow-hidden bg-[#F3EAE0] text-[#4b3828]">

      {/* HEADER */}
      <header className="relative h-[58px] min-[851px]:h-[64px] shrink-0 border-b border-[#6B4A36]/15 px-4 min-[851px]:px-6 flex items-center justify-between bg-[#7b6e5e]">

        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-1.5 min-[851px]:gap-2 text-[10px] min-[851px]:text-xs text-[#6B4A36] hover:text-[#3F2C20] transition rounded-full border border-[#6B4A36]/25 bg-white px-3 min-[851px]:px-4 py-1.5 min-[851px]:py-2"
        >
          <ArrowLeft size={15} className="min-[851px]:w-4 min-[851px]:h-4" />
          <span>Back</span>
        </button>

        <div className="absolute left-1/2 -translate-x-1/2 text-center">
          <p className="text-[7px] min-[851px]:text-[10px] uppercase tracking-[0.3em] text-[#f1e7e1]">
            IRSHAAD
          </p>
          <h1 className="text-xs min-[851px]:text-[20px] font-medium text-[#ece9e6]">
            Create your piece
          </h1>
        </div>

        <button
          onClick={handleSaveChanges}
          className="rounded-full bg-gradient-to-b from-[#5C4433] to-[#33231A] px-3 min-[851px]:px-4 py-1.5 min-[851px]:py-2 text-[9px] min-[851px]:text-[10px] text-white hover:from-[#4B3828] hover:to-[#2A1C13] transition"
        >
          <span className="min-[851px]:hidden">Save</span>
          <span className="hidden min-[851px]:inline">Save Changes</span>
        </button>

      </header>

      {/* MAIN WORKSPACE */}
      <section className="h-[calc(100dvh-58px)] min-[851px]:h-[calc(100vh-64px)] p-2 min-[851px]:p-3 md:p-4 bg-[#F3EAE0]">

        <div className="h-full w-full rounded-xl min-[851px]:rounded-2xl border border-[#6B4A36]/15 bg-white overflow-hidden">

          {/* DESKTOP */}
          <div className="hidden min-[851px]:grid h-full grid-cols-[minmax(300px,0.8fr)_minmax(500px,1.5fr)]">

            {/* LEFT — CARD AREA */}
            <div className="relative flex flex-col items-center justify-center border-r border-[#6B4A36]/10 bg-[#e6e0d6] px-8">

              <div className="relative flex items-center justify-center">
                <div
                  ref={desktopTextRef}
                  key={page.id}
                  contentEditable={activeTool === "type"}
                  suppressContentEditableWarning
                  onInput={() => handleTextInput(desktopTextRef)}
                  onKeyDown={handleTextKeyDown}
                  className="relative w-[260px] md:w-[290px] lg:w-[320px] rounded-[3px] shadow-[0_15px_45px_rgba(75,56,40,0.12)] outline-none transition-all duration-300 flex overflow-hidden px-8 py-10 whitespace-pre-wrap leading-[1.8] text-[15px] md:text-[16px]"
                  style={{
                    height: selectedSize.height,
                    fontFamily: selectedFont?.family,
                    filter: selectedFilter?.filter ?? "none",
                    color: page.textColor,
                    justifyContent: HORIZONTAL_ALIGN_STYLE[page.alignment],
                    alignItems: VERTICAL_ALIGN_STYLE[page.verticalAlign],
                    textAlign: page.alignment,
                    ...cardBackground,
                    overflowWrap: "anywhere",
                  }}
                />

                {page.sticker && (
                  <span className="pointer-events-none absolute bottom-5 right-5 text-2xl text-[#4B3828]">
                    {page.sticker}
                  </span>
                )}
              </div>

              {/* PAGE CAROUSEL */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                <div className="flex items-center gap-3">
                  <button
                    disabled={currentPage === 0}
                    onClick={() => setCurrentPage((previous) => Math.max(previous - 1, 0))}
                    className="w-6 h-6 rounded-full border border-[#6B4A36]/20 flex items-center justify-center disabled:opacity-25 hover:bg-white"
                  >
                    <ChevronLeft size={40} />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {pages.map((item, index) => (
                      <button
                        key={item.id}
                        onClick={() => setCurrentPage(index)}
                        className={`rounded-full transition-all ${
                          index === currentPage
                            ? "w-5 h-1.5 bg-[#4B3828]"
                            : "w-1.5 h-1.5 bg-[#CBB8A9]"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    disabled={currentPage === pages.length - 1}
                    onClick={() =>
                      setCurrentPage((previous) => Math.min(previous + 1, pages.length - 1))
                    }
                    className="w-6 h-6 rounded-full border border-[#6B4A36]/20 flex items-center justify-center disabled:opacity-25 hover:bg-white"
                  >
                    <ChevronRight size={22} />
                  </button>
                </div>

                {pages.length < MAX_PAGES ? (
                  <button
                    onClick={addPage}
                    className="flex items-center gap-1.5 rounded-full border border-[#6B4A36]/20 px-3 py-1.5 text-[10px] text-[#6B4A36] hover:bg-white transition"
                  >
                    <Plus size={14} />
                    Add page
                  </button>
                ) : (
                  <span className="text-[8px] text-[#A48772]">3 pages maximum</span>
                )}
              </div>

              {pages.length > 1 && (
                <button
                  onClick={() => removePage(currentPage)}
                  className="absolute bottom-6 right-5 text-[#A48772] hover:text-[#4B3828]"
                  title="Remove page"
                >
                  <X size={13} />
                </button>
              )}

            </div>

            {/* RIGHT — TOOLS + OPTIONS */}
            <div className="min-w-0 flex flex-col p-4 bg-gradient-to-b from-[#4A3626] to-[#241609]">

              <div className="shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-amber-50">
                    <p className="text-[8px] uppercase tracking-[0.25em] text-[#C9A063]">Tools</p>
                    <h2 className="text-sm font-medium">Customize</h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {tools.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => selectTool(tool.id)}
                      className={`flex-1 min-w-0 h-[58px] rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                        activeTool === tool.id
                          ? "bg-gradient-to-b from-[#F0DAB2] to-[#D4AD74] text-[#4B3828] border-white/60"
                          : "bg-gradient-to-b from-[#E8CBA0] to-[#C9A063] text-[#4B3828] border-transparent hover:from-[#EDD3AC] hover:to-[#CEA96A]"
                      }`}
                    >
                      {tool.icon}
                      <span className="text-[8px] truncate max-w-full px-1">{tool.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 min-h-0 mt-3 rounded-xl border border-[#6B4A36]/25 bg-gradient-to-br from-[#3E2B1F] to-[#241609] overflow-hidden">

                {activeTool === "background" && (
                  <BackgroundOptions
                    mode={backgroundMode}
                    setMode={setBackgroundMode}
                    background={page.background}
                    setBackground={(value) =>
                      updatePage({ background: value, uploadedImage: null })
                    }
                    onUpload={() => fileInputRef.current?.click()}
                    templateOffset={templateOffset}
                    setTemplateOffset={setTemplateOffset}
                    colorOffset={colorOffset}
                    setColorOffset={setColorOffset}
                  />
                )}

                {activeTool === "type" && (
                  <TypeOptions
                    textColor={page.textColor}
                    setTextColor={(value) => updatePage({ textColor: value })}
                    alignment={page.alignment}
                    setAlignment={(value) => updatePage({ alignment: value })}
                    verticalAlign={page.verticalAlign}
                    setVerticalAlign={(value) =>
                      updatePage({ verticalAlign: value })
                    }
                  />
                )}

                {activeTool === "fonts" && (
                  <FontOptions
                    selected={page.fontId}
                    onSelect={(id) => updatePage({ fontId: id })}
                    offset={fontOffset}
                    setOffset={setFontOffset}
                  />
                )}

                {activeTool === "filters" && (
                  <FilterOptions
                    selected={page.filterId}
                    onSelect={(id) => updatePage({ filterId: id })}
                    offset={filterOffset}
                    setOffset={setFilterOffset}
                  />
                )}

                {activeTool === "size" && (
                  <SizeOptions
                    selected={page.size}
                    onSelect={(id) => updatePage({ size: id })}
                  />
                )}

                {activeTool === "stickers" && (
                  <StickerOptions
                    selected={page.sticker}
                    onSelect={(sticker) => updatePage({ sticker })}
                    offset={stickerOffset}
                    setOffset={setStickerOffset}
                  />
                )}

              </div>

            </div>

          </div>

          {/* MOBILE */}
          <div className="flex min-[851px]:hidden h-full flex-col bg-[#F3EAE0]">

            <div className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-3">

              <div className="relative flex items-center justify-center max-h-full max-w-full">
                <div
                  ref={mobileTextRef}
                  key={page.id}
                  contentEditable={activeTool === "type"}
                  suppressContentEditableWarning
                  onInput={() => handleTextInput(mobileTextRef)}
                  onKeyDown={handleTextKeyDown}
                  className="relative w-[210px] xs:w-[220px] sm:w-[240px] rounded-[2px] shadow-[0_12px_35px_rgba(75,56,40,0.13)] outline-none flex overflow-hidden px-6 py-8 whitespace-pre-wrap leading-[1.7] text-[13px] sm:text-[14px]"
                  style={{
                    height:
                      selectedSize.id === "small"
                        ? 260
                        : selectedSize.id === "medium"
                        ? 330
                        : selectedSize.id === "large"
                        ? 390
                        : 440,
                    fontFamily: selectedFont?.family,
                    filter: selectedFilter?.filter ?? "none",
                    color: page.textColor,
                    justifyContent: HORIZONTAL_ALIGN_STYLE[page.alignment],
                    alignItems: VERTICAL_ALIGN_STYLE[page.verticalAlign],
                    textAlign: page.alignment,
                    ...cardBackground,
                    overflowWrap: "anywhere",
                  }}
                />

                {page.sticker && (
                  <span className="pointer-events-none absolute bottom-4 right-4 text-xl">
                    {page.sticker}
                  </span>
                )}
              </div>

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
                <button
                  disabled={currentPage === 0}
                  onClick={() => setCurrentPage((previous) => Math.max(previous - 1, 0))}
                  className="w-7 h-7 rounded-full border border-[#6B4A36]/20 flex items-center justify-center bg-white disabled:opacity-20"
                >
                  <ChevronLeft size={22} />
                </button>

                <div className="flex gap-1.5">
                  {pages.map((item, index) => (
                    <button
                      key={item.id}
                      onClick={() => setCurrentPage(index)}
                      className={`transition-all rounded-full ${
                        index === currentPage
                          ? "w-5 h-1.5 bg-[#4B3828]"
                          : "w-1.5 h-1.5 bg-[#CBB8A9]"
                      }`}
                    />
                  ))}
                </div>

                <button
                  disabled={currentPage === pages.length - 1}
                  onClick={() =>
                    setCurrentPage((previous) => Math.min(previous + 1, pages.length - 1))
                  }
                  className="w-7 h-7 rounded-full border border-[#6B4A36]/20 flex items-center justify-center bg-white disabled:opacity-20"
                >
                  <ChevronRight size={22} />
                </button>
              </div>

            </div>

            {/* MOBILE EDITOR */}
            <div className="relative shrink-0 border-t border-[#6B4A36]/20 bg-gradient-to-b from-[#4A3626] to-[#241609]">

              <div className="h-[118px] px-2 pt-2">
                <MobileOptions
                  activeTool={activeTool}
                  backgroundMode={backgroundMode}
                  setBackgroundMode={setBackgroundMode}
                  page={page}
                  updatePage={updatePage}
                  onUpload={() => fileInputRef.current?.click()}
                  templateOffset={templateOffset}
                  setTemplateOffset={setTemplateOffset}
                  colorOffset={colorOffset}
                  setColorOffset={setColorOffset}
                  fontOffset={fontOffset}
                  setFontOffset={setFontOffset}
                  filterOffset={filterOffset}
                  setFilterOffset={setFilterOffset}
                  stickerOffset={stickerOffset}
                  setStickerOffset={setStickerOffset}
                />
              </div>

              <div className="h-[66px] border-t border-[#6B4A36]/20 px-2 flex items-center justify-center">
                <div className="w-full max-w-[500px] grid grid-cols-6 gap-1">
                  {tools.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => selectTool(tool.id)}
                      className={`h-[54px] rounded-lg flex flex-col items-center justify-center gap-1 transition ${
                        activeTool === tool.id
                          ? "bg-gradient-to-b from-[#F0DAB2] to-[#D4AD74] text-[#4B3828]"
                          : "bg-gradient-to-b from-[#E8CBA0] to-[#C9A063] text-[#4B3828]"
                      }`}
                    >
                      <span className="[&>svg]:w-[18px] [&>svg]:h-[18px]">{tool.icon}</span>
                      <span className="text-[7px] leading-none">{tool.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {pages.length < MAX_PAGES && (
                <div className="absolute bottom-2 right-2">
                  <button
                    onClick={addPage}
                    className="w-7 h-7 rounded-full bg-gradient-to-b from-[#5C4433] to-[#33231A] text-white flex items-center justify-center shadow-sm"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}

            </div>

          </div>

        </div>

      </section>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUpload}
      />

      {(imageUploading || uploadError) && (
        <div className="fixed bottom-5 left-1/2 z-[100] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl bg-[#33231A] px-4 py-3 text-center text-xs text-[#f5efe7] shadow-[0_16px_45px_rgba(35,18,8,0.35)]">
          {imageUploading ? "Uploading your background..." : uploadError}

          {!imageUploading && (
            <button
              type="button"
              onClick={() => setUploadError("")}
              className="ml-3 underline underline-offset-2"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

    </main>
  );
}

/* =========================================================
   MOBILE OPTIONS
========================================================= */

interface MobileOptionsProps {
  activeTool: Tool;
  backgroundMode: BackgroundMode;
  setBackgroundMode: (mode: BackgroundMode) => void;
  page: PageData;
  updatePage: (updates: Partial<PageData>) => void;
  onUpload: () => void;
  templateOffset: number;
  setTemplateOffset: (value: number) => void;
  colorOffset: number;
  setColorOffset: (value: number) => void;
  fontOffset: number;
  setFontOffset: (value: number) => void;
  filterOffset: number;
  setFilterOffset: (value: number) => void;
  stickerOffset: number;
  setStickerOffset: (value: number) => void;
}

function MobileOptions({
  activeTool,
  backgroundMode,
  setBackgroundMode,
  page,
  updatePage,
  onUpload,
  templateOffset,
  setTemplateOffset,
  colorOffset,
  setColorOffset,
  fontOffset,
  setFontOffset,
  filterOffset,
  setFilterOffset,
  stickerOffset,
  setStickerOffset,
}: MobileOptionsProps) {
  if (activeTool === "background") {
    return (
      <BackgroundOptions
        mode={backgroundMode}
        setMode={setBackgroundMode}
        background={page.background}
        setBackground={(value: string) =>
          updatePage({ background: value, uploadedImage: null })
        }
        onUpload={onUpload}
        templateOffset={templateOffset}
        setTemplateOffset={setTemplateOffset}
        colorOffset={colorOffset}
        setColorOffset={setColorOffset}
      />
    );
  }

  if (activeTool === "type") {
    return (
      <TypeOptions
        textColor={page.textColor}
        setTextColor={(value) => updatePage({ textColor: value })}
        alignment={page.alignment}
        setAlignment={(value) => updatePage({ alignment: value })}
        verticalAlign={page.verticalAlign}
        setVerticalAlign={(value) => updatePage({ verticalAlign: value })}
      />
    );
  }

  if (activeTool === "fonts") {
    return (
      <FontOptions
        selected={page.fontId}
        onSelect={(id) => updatePage({ fontId: id })}
        offset={fontOffset}
        setOffset={setFontOffset}
      />
    );
  }

  if (activeTool === "filters") {
    return (
      <FilterOptions
        selected={page.filterId}
        onSelect={(id) => updatePage({ filterId: id })}
        offset={filterOffset}
        setOffset={setFilterOffset}
      />
    );
  }

  if (activeTool === "size") {
    return (
      <SizeOptions
        selected={page.size}
        onSelect={(id) => updatePage({ size: id })}
      />
    );
  }

  if (activeTool === "stickers") {
    return (
      <StickerOptions
        selected={page.sticker}
        onSelect={(sticker) => updatePage({ sticker })}
        offset={stickerOffset}
        setOffset={setStickerOffset}
      />
    );
  }

  return null;
}

/* =========================================================
   BACKGROUND OPTIONS
========================================================= */

function BackgroundOptions({
  mode,
  setMode,
  background,
  setBackground,
  onUpload,
  templateOffset,
  setTemplateOffset,
  colorOffset,
  setColorOffset,
}: {
  mode: BackgroundMode;
  setMode: (mode: BackgroundMode) => void;
  background: string;
  setBackground: (value: string) => void;
  onUpload: () => void;
  templateOffset: number;
  setTemplateOffset: (value: number) => void;
  colorOffset: number;
  setColorOffset: (value: number) => void;
}) {
  if (mode === "main") {
    return (
      <div className="h-full flex flex-col justify-center p-3 min-[851px]:p-5 border border-[#C9A98F]/30 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_15px_40px_rgba(35,18,8,0.28)]"
style={{
  background:
    "radial-gradient(circle at 72% 65%, rgba(139,101,70,0.32) 0%, rgba(92,59,38,0.12) 28%, transparent 55%), radial-gradient(circle at 15% 10%, rgba(142,104,72,0.20) 0%, transparent 42%), linear-gradient(135deg, #4a2c1d 0%, #3d2316 45%, #422617 70%, #6a4931 100%)",
}}>
        <div className="mb-3 min-[851px]:mb-4">
          <p className="text-[7px] min-[851px]:text-[8px] uppercase tracking-[0.25em] text-[#C9A063]">
            Edit
          </p>
          <h3 className="text-sm min-[851px]:text-base font-medium text-white">Background</h3>
        </div>

        <div className="grid grid-cols-3 gap-2 min-[851px]:gap-3">
          <SmallChoice icon={<ImagePlus size={16} />} label="Templates" onClick={() => setMode("templates")} />
          <SmallChoice icon={<Palette size={16} />} label="Colors" onClick={() => setMode("colors")} />
          <SmallChoice icon={<Upload size={16} />} label="Upload" onClick={onUpload} />
        </div>
      </div>
    );
  }

  if (mode === "templates") {
    const visible = templates.slice(templateOffset, templateOffset + 4);

    return (
      <OptionCarousel
        title="Templates"
        back={() => setMode("main")}
        canLeft={templateOffset > 0}
        canRight={templateOffset + 4 < templates.length}
        left={() => setTemplateOffset(Math.max(templateOffset - 1, 0))}
        right={() => setTemplateOffset(templateOffset + 1)}
      >
        {visible.map((template) => (
          <button
            key={template.id}
            onClick={() => setBackground(template.background)}
            className="h-[70px] min-[851px]:h-[110px] min-w-0 rounded-lg min-[851px]:rounded-xl overflow-hidden border border-[#6B4A36]/12 hover:border-[#4B3828] transition relative"
            style={{ background: template.background }}
          >
            <span className="absolute bottom-0 inset-x-0 bg-white/80 backdrop-blur-sm py-1 min-[851px]:py-1.5 text-[7px] min-[851px]:text-[8px]">
              {template.name}
            </span>
          </button>
        ))}
      </OptionCarousel>
    );
  }

  if (mode === "colors") {
    const visible = colors.slice(colorOffset, colorOffset + 12);

    return (
      <OptionCarousel
        title="Colors"
        back={() => setMode("main")}
        canLeft={colorOffset > 0}
        canRight={colorOffset + 12 < colors.length}
        left={() => setColorOffset(Math.max(colorOffset - 1, 0))}
        right={() => setColorOffset(colorOffset + 1)}
      >
        <div className="col-span-4 grid grid-cols-6 gap-2 min-[851px]:gap-3 w-full">
          {visible.map((color) => (
            <button
              key={color}
              title={color}
              onClick={() => setBackground(color)}
              className={`w-full aspect-square rounded-full border transition hover:scale-105 ${
                background === color
                  ? "border-[#D4AD74] ring-2 ring-[#D4AD74]/40"
                  : "border-white/20"
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </OptionCarousel>
    );
  }

  return (
    <div className="h-full flex flex-col justify-center p-3 min-[851px]:p-5">
      <div className="flex items-center justify-between mb-3 min-[851px]:mb-4">
        <button
          onClick={() => setMode("main")}
          className="flex items-center gap-1 text-[8px] min-[851px]:text-[9px] text-[#C9A063]"
        >
          <ChevronLeft size={12} className="min-[851px]:w-[13px] min-[851px]:h-[13px]" />
          Background
        </button>
        <span className="text-[8px] uppercase tracking-[0.2em] text-[#C9A063]">Upload</span>
      </div>

      <button
        onClick={onUpload}
        className="h-[75px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border border-dashed border-white/25 bg-white/5 hover:bg-white/10 transition flex items-center justify-center gap-2 min-[851px]:gap-3"
      >
        <Upload size={16} className="min-[851px]:w-[18px] min-[851px]:h-[18px] text-[#C9A063]" />
        <div className="text-left">
          <p className="text-[10px] min-[851px]:text-xs text-white">Upload an image</p>
          <p className="text-[7px] min-[851px]:text-[8px] text-[#C9A063]">JPG, PNG or WEBP</p>
        </div>
      </button>
    </div>
  );
}

/* =========================================================
   TYPE
========================================================= */

function TypeOptions({
  textColor,
  setTextColor,
  alignment,
  setAlignment,
  verticalAlign,
  setVerticalAlign,
}: {
  textColor: string;
  setTextColor: (value: string) => void;
  alignment: TextAlignment;
  setAlignment: (value: TextAlignment) => void;
  verticalAlign: VerticalAlignment;
  setVerticalAlign: (value: VerticalAlignment) => void;
}) {
  const [offset, setOffset] = useState(0);

  const pageSize = 12;
  const visible = colors.slice(offset, offset + pageSize);

  const horizontalOptions: {
    value: TextAlignment;
    label: string;
    icon: ReactNode;
  }[] = [
    { value: "left", label: "Left", icon: <AlignLeft size={13} /> },
    { value: "center", label: "Center", icon: <AlignCenter size={13} /> },
    { value: "right", label: "Right", icon: <AlignRight size={13} /> },
  ];

  const verticalOptions: { value: VerticalAlignment; label: string }[] = [
    { value: "top", label: "Top" },
    { value: "center", label: "Middle" },
    { value: "bottom", label: "Bottom" },
  ];

  return (
    <div className="h-full min-h-0 overflow-y-auto p-2 min-[851px]:p-5">
      <p className="hidden min-[851px]:block text-center mb-2 min-[851px]:mb-3">
        <Type size={18} className="mx-auto mb-1 text-[#C9A063]" />
        <span className="text-[10px] min-[851px]:text-sm font-medium text-white">
          Write directly on your card
        </span>
        <span className="block text-[7px] min-[851px]:text-[9px] text-[#C9A063] mt-0.5">
          Select Type, then click inside the card and start writing.
        </span>
      </p>

      <div
        className="rounded-[14px] min-[851px]:rounded-[16px] border border-[#C9A98F]/30 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_15px_40px_rgba(35,18,8,0.28)]"
        style={{
          background:
            "radial-gradient(circle at 72% 65%, rgba(139,101,70,0.32) 0%, rgba(92,59,38,0.12) 28%, transparent 55%), radial-gradient(circle at 15% 10%, rgba(142,104,72,0.20) 0%, transparent 42%), linear-gradient(135deg, #4a2c1d 0%, #3d2316 45%, #422617 70%, #6a4931 100%)",
        }}
      >
        <div className="px-2.5 py-2 min-[851px]:px-4 min-[851px]:py-3">
          <div className="flex items-center justify-between gap-2 mb-1.5 min-[851px]:mb-2">
            <span className="text-[8px] min-[851px]:text-[9px] text-[#E4D3BF]">
              Align words
            </span>

            <div className="flex items-center gap-1">
              {horizontalOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  title={`Align ${option.label.toLowerCase()}`}
                  aria-label={`Align ${option.label.toLowerCase()}`}
                  onClick={() => setAlignment(option.value)}
                  className={`flex h-6 w-7 items-center justify-center rounded-md border transition ${
                    alignment === option.value
                      ? "border-[#D4AD74] bg-[#D4AD74] text-[#2b1a10]"
                      : "border-white/15 bg-white/5 text-[#E4D3BF] hover:bg-white/10"
                  }`}
                >
                  {option.icon}
                </button>
              ))}

              <span className="mx-0.5 h-4 w-px bg-white/15" />

              {verticalOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  title={`Place words at the ${option.label.toLowerCase()}`}
                  aria-label={`Place words at the ${option.label.toLowerCase()}`}
                  onClick={() => setVerticalAlign(option.value)}
                  className={`h-6 rounded-md border px-1.5 text-[7px] font-medium uppercase tracking-[0.06em] transition ${
                    verticalAlign === option.value
                      ? "border-[#D4AD74] bg-[#D4AD74] text-[#2b1a10]"
                      : "border-white/15 bg-white/5 text-[#E4D3BF] hover:bg-white/10"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-2 h-[30px] min-[851px]:h-[38px] rounded-lg border border-white/15 bg-white/5 px-2.5 cursor-pointer hover:bg-white/10 transition">
            <span className="text-[8px] min-[851px]:text-[9px] text-[#E4D3BF]">
              Text color
            </span>

            <span className="flex items-center gap-2">
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent"
              />

              <span className="hidden min-[851px]:inline text-[8px] uppercase text-[#C9A063]">
                {textColor}
              </span>
            </span>
          </label>

          <div className="hidden min-[851px]:block mt-2.5">
            <div className="grid grid-cols-6 gap-2">
              {visible.map((color) => (
                <button
                  key={color}
                  title={color}
                  onClick={() => setTextColor(color)}
                  className={`w-full aspect-square rounded-full border transition hover:scale-105 ${
                    textColor.toLowerCase() === color.toLowerCase()
                      ? "border-[#D4AD74] ring-2 ring-[#D4AD74]/40"
                      : "border-white/20"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <div className="flex items-center justify-between mt-2">
              <span className="text-[7px] text-[#C9A063]/70">
                {offset + 1}–{Math.min(offset + pageSize, colors.length)} of{" "}
                {colors.length}
              </span>

              <div className="flex gap-1">
                <button
                  disabled={offset === 0}
                  onClick={() => setOffset(Math.max(offset - 1, 0))}
                  className="w-6 h-6 rounded-full border border-white/20 bg-white/5 flex items-center justify-center disabled:opacity-20 hover:bg-white/10"
                >
                  <ChevronLeft size={12} className="text-white" />
                </button>

                <button
                  disabled={offset + pageSize >= colors.length}
                  onClick={() => setOffset(offset + 1)}
                  className="w-6 h-6 rounded-full border border-white/20 bg-white/5 flex items-center justify-center disabled:opacity-20 hover:bg-white/10"
                >
                  <ChevronRight size={12} className="text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FONTS
========================================================= */

function FontOptions({
  selected,
  onSelect,
  offset,
  setOffset,
}: {
  selected: string;
  onSelect: (id: string) => void;
  offset: number;
  setOffset: (value: number) => void;
}) {
  const visible = fonts.slice(offset, offset + 4);

  return (
    <OptionCarousel
      title="Fonts"
      canLeft={offset > 0}
      canRight={offset + 4 < fonts.length}
      left={() => setOffset(Math.max(offset - 1, 0))}
      right={() => setOffset(offset + 1)}
    >
      {visible.map((font) => (
        <button
          key={font.id}
          onClick={() => onSelect(font.id)}
          className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border transition ${
            selected === font.id
              ? "border-[#D4AD74] bg-white/10 ring-2 ring-[#D4AD74]/30"
              : "border-white/15 bg-white/5 hover:bg-white/10"
          }`}
        >
          <span className="text-2xl min-[851px]:text-3xl text-white" style={{ fontFamily: font.family }}>
            Aa
          </span>
          <span className="block mt-1 min-[851px]:mt-2 text-[7px] min-[851px]:text-[8px] text-[#E4D3BF]">
            {font.name}
          </span>
        </button>
      ))}
    </OptionCarousel>
  );
}

/* =========================================================
   FILTERS
========================================================= */

function FilterOptions({
  selected,
  onSelect,
  offset,
  setOffset,
}: {
  selected: string;
  onSelect: (id: string) => void;
  offset: number;
  setOffset: (value: number) => void;
}) {
  const visible = filters.slice(offset, offset + 4);

  return (
    <OptionCarousel
      title="Filters"
      canLeft={offset > 0}
      canRight={offset + 4 < filters.length}
      left={() => setOffset(Math.max(offset - 1, 0))}
      right={() => setOffset(offset + 1)}
    >
      {visible.map((filter) => (
        <button
          key={filter.id}
          onClick={() => onSelect(filter.id)}
          className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border transition ${
            selected === filter.id
              ? "border-[#D4AD74] bg-white/10 ring-2 ring-[#D4AD74]/30"
              : "border-white/15 bg-white/5"
          }`}
        >
          <div
            className="mx-auto w-[38px] h-[38px] min-[851px]:w-[55px] min-[851px]:h-[55px] rounded-lg bg-[#D8C8BA]"
            style={{ filter: filter.filter }}
          />
          <span className="block mt-1 min-[851px]:mt-2 text-[7px] min-[851px]:text-[8px] text-[#E4D3BF]">
            {filter.name}
          </span>
        </button>
      ))}
    </OptionCarousel>
  );
}

/* =========================================================
   SIZE
========================================================= */

function SizeOptions({
  selected,
  onSelect,
}: {
  selected: SizeType;
  onSelect: (id: SizeType) => void;
}) {
  return (
    <div className="h-full flex flex-col justify-center px-3 min-[851px]:px-5">
      <OptionTitle title="Size" />

      <div className="grid grid-cols-4 gap-2 min-[851px]:gap-3 mt-3 min-[851px]:mt-4">
        {sizes.map((size) => (
          <button
            key={size.id}
            onClick={() => onSelect(size.id)}
            className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border flex flex-col items-center justify-center gap-1 min-[851px]:gap-2 transition ${
              selected === size.id
                ? "border-[#D4AD74] bg-white/10 ring-2 ring-[#D4AD74]/30"
                : "border-white/15 bg-white/5"
            }`}
          >
            <div
              className="w-6 min-[851px]:w-8 border border-white/60 rounded-sm"
              style={{
                height:
                  size.id === "small" ? 22 : size.id === "medium" ? 32 : size.id === "large" ? 42 : 52,
              }}
            />
            <span className="text-[7px] min-[851px]:text-[8px] text-[#E4D3BF]">{size.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   STICKERS
========================================================= */

function StickerOptions({
  selected,
  onSelect,
  offset,
  setOffset,
}: {
  selected: string | null;
  onSelect: (value: string) => void;
  offset: number;
  setOffset: (value: number) => void;
}) {
  const visible = stickers.slice(offset, offset + 4);

  return (
    <OptionCarousel
      title="Stickers"
      canLeft={offset > 0}
      canRight={offset + 4 < stickers.length}
      left={() => setOffset(Math.max(offset - 1, 0))}
      right={() => setOffset(offset + 1)}
    >
      {visible.map((sticker) => (
        <button
          key={sticker.id}
          onClick={() => onSelect(sticker.value)}
          className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border flex flex-col items-center justify-center gap-1 min-[851px]:gap-2 transition ${
            selected === sticker.value
              ? "border-[#D4AD74] bg-white/10 ring-2 ring-[#D4AD74]/30"
              : "border-white/15 bg-white/5"
          }`}
        >
          <span className="text-2xl min-[851px]:text-3xl">{sticker.value}</span>
          <span className="text-[7px] min-[851px]:text-[8px] text-[#E4D3BF]">{sticker.name}</span>
        </button>
      ))}
    </OptionCarousel>
  );
}

/* =========================================================
   GENERIC OPTION CAROUSEL
========================================================= */

function OptionCarousel({
  title,
  back,
  canLeft,
  canRight,
  left,
  right,
  children,
}: {
  title?: string;
  back?: () => void;
  canLeft: boolean;
  canRight: boolean;
  left: () => void;
  right: () => void;
  children: ReactNode;
}) {
  return (
    <div
  className="h-full flex flex-col px-2.5 py-2 min-[851px]:p-5 flex-1 min-h-0 mt-4 rounded-[16px] border border-[#C9A98F]/30 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_15px_40px_rgba(35,18,8,0.28)]"
  style={{
    background:
      "radial-gradient(circle at 72% 65%, rgba(139,101,70,0.32) 0%, rgba(92,59,38,0.12) 28%, transparent 55%), radial-gradient(circle at 15% 10%, rgba(142,104,72,0.20) 0%, transparent 42%), linear-gradient(135deg, #4a2c1d 0%, #3d2316 45%, #422617 70%, #6a4931 100%)",
  }}
>
      <div className="flex items-center justify-between mb-2 min-[851px]:mb-4">
        <div className="flex items-center gap-1.5 min-[851px]:gap-2">
          {back && (
            <button
              onClick={back}
              className="w-5 h-5 min-[851px]:w-6 min-[851px]:h-6 rounded-full border border-white/20 bg-white/5 flex items-center justify-center hover:bg-white/10"
            >
              <ChevronLeft size={11} className="min-[851px]:w-[13px] min-[851px]:h-[13px] text-white" />
            </button>
          )}
          <div>
            <p className="text-[7px] min-[851px]:text-[8px] uppercase tracking-[0.2em] min-[851px]:tracking-[0.25em] text-[#C9A063]">
              Edit
            </p>
            <h3 className="text-[10px] min-[851px]:text-sm font-medium text-white">{title}</h3>
          </div>
        </div>

        <div className="flex gap-1">
          <button
            disabled={!canLeft}
            onClick={left}
            className="w-6 h-6 min-[851px]:w-7 min-[851px]:h-7 rounded-full border border-white/20 bg-white/5 flex items-center justify-center disabled:opacity-20 hover:bg-white/10"
          >
            <ChevronLeft size={12} className="min-[851px]:w-[14px] min-[851px]:h-[14px] text-white" />
          </button>
          <button
            disabled={!canRight}
            onClick={right}
            className="w-6 h-6 min-[851px]:w-7 min-[851px]:h-7 rounded-full border border-white/20 bg-white/5 flex items-center justify-center disabled:opacity-20 hover:bg-white/10"
          >
            <ChevronRight size={12} className="min-[851px]:w-[14px] min-[851px]:h-[14px] text-white" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center min-h-0">
        <div className="grid grid-cols-4 gap-1.5 min-[851px]:gap-3 w-full">{children}</div>
      </div>
    </div>
  );
}

/* =========================================================
   SMALL CHOICE
========================================================= */

function SmallChoice({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="h-[65px] min-[851px]:h-[95px] rounded-lg min-[851px]:rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 transition flex flex-col items-center justify-center gap-1 min-[851px]:gap-2"
    >
      <span className="text-[#C9A063]">{icon}</span>
      <span className="text-[8px] min-[851px]:text-[9px] text-[#E4D3BF]">{label}</span>
    </button>
  );
}

/* =========================================================
   OPTION TITLE
========================================================= */

function OptionTitle({ title }: { title: string }) {
  return (
    <div  >
      <p className="text-[7px] min-[851px]:text-[8px] uppercase tracking-[0.2em] min-[851px]:tracking-[0.25em] text-[#C9A063]">
        Edit
      </p>
      <h3 className="text-[10px] min-[851px]:text-sm font-medium text-white">{title}</h3>
    </div>
  );
}
