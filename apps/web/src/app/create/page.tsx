"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Maximize2,
  Palette,
  Plus,
  SlidersHorizontal,
  SmilePlus,
  Sparkles,
  Type,
  Upload,
  X,
} from "lucide-react";

import { fonts } from "@/app/create/fonts";
import { colors } from "@/app/create/colors";
import { templates } from "@/app/create/templates";
import { stickers } from "@/app/create/stickers";

/* =========================================================
   TYPES
========================================================= */

type Tool =
  | "background"
  | "type"
  | "fonts"
  | "filters"
  | "size"
  | "stickers"
  | "effects";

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

type PageData = {
  id: number;
  content: string;
  background: string;
  uploadedImage: string | null;
  fontId: string;
  filterId: string;
  size: SizeType;
  sticker: string | null;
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
  {
    id: "small",
    label: "Small",
    height: 300,
  },
  {
    id: "medium",
    label: "Medium",
    height: 400,
  },
  {
    id: "large",
    label: "Large",
    height: 500,
  },
  {
    id: "extra-large",
    label: "Extra Large",
    height: 580,
  },
];

const filters = [
  {
    id: "original",
    name: "Original",
    filter: "none",
  },
  {
    id: "soft",
    name: "Soft",
    filter: "brightness(1.05) saturate(.8)",
  },
  {
    id: "warm",
    name: "Warm",
    filter: "sepia(.15) saturate(1.1)",
  },
  {
    id: "moody",
    name: "Moody",
    filter: "brightness(.82) saturate(.8)",
  },
  {
    id: "fade",
    name: "Fade",
    filter: "contrast(.85) brightness(1.08)",
  },
  {
    id: "muted",
    name: "Muted",
    filter: "saturate(.55)",
  },
  {
    id: "contrast",
    name: "Contrast",
    filter: "contrast(1.15)",
  },
  {
    id: "dreamy",
    name: "Dreamy",
    filter: "brightness(1.06) contrast(.88) saturate(.75)",
  },
];

const effects = [
  "Overlay",
  "Blur",
  "Grain",
  "Vignette",
  "Glow",
  "Fade",
  "Shadow",
  "Paper",
];

/* =========================================================
   TOOLS
========================================================= */

const tools: {
  id: Tool;
  label: string;
  icon: ReactNode;
}[] = [
  {
    id: "background",
    label: "Background",
    icon: <Palette size={22} />,
  },
  {
    id: "type",
    label: "Type",
    icon: <Type size={22} />,
  },
  {
    id: "fonts",
    label: "Fonts",
    icon: <Type size={22} />,
  },
  {
    id: "filters",
    label: "Filters",
    icon: <SlidersHorizontal size={22} />,
  },
  {
    id: "size",
    label: "Size",
    icon: <Maximize2 size={22} />,
  },
  {
    id: "stickers",
    label: "Stickers",
    icon: <SmilePlus size={22} />,
  },
  {
    id: "effects",
    label: "Effects",
    icon: <Sparkles size={22} />,
  },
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
});

/* =========================================================
   PAGE
========================================================= */

export default function CreatePage() {
  const [pages, setPages] = useState<PageData[]>([
    createPage(1),
  ]);

  const [currentPage, setCurrentPage] = useState(0);

  const [activeTool, setActiveTool] =
    useState<Tool>("background");

  const [backgroundMode, setBackgroundMode] =
    useState<BackgroundMode>("main");

  const [templateOffset, setTemplateOffset] =
    useState(0);

  const [colorOffset, setColorOffset] =
    useState(0);

  const [fontOffset, setFontOffset] =
    useState(0);

  const [filterOffset, setFilterOffset] =
    useState(0);

  const [stickerOffset, setStickerOffset] =
    useState(0);

  const [effectOffset, setEffectOffset] =
    useState(0);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const desktopTextRef =
    useRef<HTMLDivElement>(null);

  const mobileTextRef =
    useRef<HTMLDivElement>(null);

  const page = pages[currentPage];

  const selectedFont =
    fonts.find(
      (font) => font.id === page.fontId
    ) ?? fonts[0];

  const selectedFilter =
    filters.find(
      (filter) =>
        filter.id === page.filterId
    ) ?? filters[0];

  const selectedSize =
    sizes.find(
      (size) => size.id === page.size
    ) ?? sizes[1];

  /* =====================================================
     UPDATE CURRENT PAGE
  ===================================================== */

  const updatePage = (
    updates: Partial<PageData>
  ) => {
    setPages((previous) =>
      previous.map((item, index) =>
        index === currentPage
          ? {
              ...item,
              ...updates,
            }
          : item
      )
    );
  };

  /* =====================================================
     RESET SUB CAROUSEL WHEN TOOL CHANGES
  ===================================================== */

  const selectTool = (tool: Tool) => {
    setActiveTool(tool);

    setBackgroundMode("main");

    setTemplateOffset(0);
    setColorOffset(0);
    setFontOffset(0);
    setFilterOffset(0);
    setStickerOffset(0);
    setEffectOffset(0);
  };

  /* =====================================================
     ADD PAGE
  ===================================================== */

  const addPage = () => {
    if (pages.length >= MAX_PAGES) return;

    const newPage = createPage(
      pages.length + 1
    );

    setPages((previous) => [
      ...previous,
      newPage,
    ]);

    setCurrentPage(pages.length);
  };

  /* =====================================================
     REMOVE PAGE
  ===================================================== */

  const removePage = (index: number) => {
    if (pages.length === 1) return;

    setPages((previous) =>
      previous.filter(
        (_, pageIndex) =>
          pageIndex !== index
      )
    );

    setCurrentPage((previous) =>
      Math.min(
        previous,
        pages.length - 2
      )
    );
  };

  /* =====================================================
     DIRECT TEXT EDITING
  ===================================================== */

  const handleTextInput = (
    ref: React.RefObject<HTMLDivElement | null>
  ) => {
    if (!ref.current) return;

    updatePage({
      content:
        ref.current.innerText,
    });
  };

  /* =====================================================
     IMAGE UPLOAD
  ===================================================== */

  const handleUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) return;

    const url =
      URL.createObjectURL(file);

    updatePage({
      uploadedImage: url,
    });

    setBackgroundMode("upload");
  };

  /* =====================================================
     KEEP CONTENT EDITABLE WHEN PAGE CHANGES
  ===================================================== */

  useEffect(() => {
    if (desktopTextRef.current) {
      desktopTextRef.current.innerText =
        page.content;
    }

    if (mobileTextRef.current) {
      mobileTextRef.current.innerText =
        page.content;
    }
  }, [currentPage]);

  /* =====================================================
     CARD BACKGROUND
  ===================================================== */

  const cardBackground =
    page.uploadedImage
      ? {
          backgroundImage: `url(${page.uploadedImage})`,
          backgroundSize: "cover",
          backgroundPosition:
            "center",
        }
      : {
          background: page.background,
        };

  return (
    <main className="h-[100dvh] min-[851px]:h-screen w-full overflow-hidden bg-white min-[851px]:bg-amber-950 text-[#4b3828]">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="relative h-[58px] min-[851px]:h-[64px] shrink-0 border-b border-[#6B4A36]/15 px-4 min-[851px]:px-6 flex items-center justify-between bg-white">

        <button
          onClick={() =>
            window.history.back()
          }
          className="flex items-center gap-1.5 min-[851px]:gap-2 text-[10px] min-[851px]:text-xs text-[#6B4A36] hover:text-[#3F2C20] transition"
        >
          <ArrowLeft
            size={15}
            className="min-[851px]:w-4 min-[851px]:h-4"
          />

          <span>Back</span>
        </button>

        <div className="absolute left-1/2 -translate-x-1/2 text-center">

          <p className="text-[7px] min-[851px]:text-[8px] uppercase tracking-[0.3em] text-[#98745C]">
            IRSHAAD
          </p>

          <h1 className="text-xs min-[851px]:text-sm font-medium text-[#4B3828]">
            Create your piece
          </h1>

        </div>

        <button
          className="rounded-full bg-[#4B3828] px-3 min-[851px]:px-4 py-1.5 min-[851px]:py-2 text-[9px] min-[851px]:text-[10px] text-white hover:bg-[#36261C] transition"
        >
          <span className="min-[851px]:hidden">
            Save
          </span>

          <span className="hidden min-[851px]:inline">
            Save Changes
          </span>
        </button>

      </header>

      {/* =================================================
          MAIN WORKSPACE
      ================================================= */}

      <section className="h-[calc(100dvh-58px)] min-[851px]:h-[calc(100vh-64px)] p-2 min-[851px]:p-3 md:p-4 bg-[#4B3828]">

        <div className="h-full w-full rounded-xl min-[851px]:rounded-2xl border border-[#6B4A36]/15 bg-white overflow-hidden">

          {/* =================================================
              DESKTOP
          ================================================= */}

          <div className="hidden min-[851px]:grid h-full grid-cols-[minmax(300px,0.8fr)_minmax(500px,1.5fr)]">

            {/* =================================================
                LEFT — CARD AREA
            ================================================= */}

            <div className="relative flex flex-col items-center justify-center border-r border-[#6B4A36]/10 bg-white px-8">

              {/* CARD */}

              <div className="relative flex items-center justify-center">

                <div
                  ref={desktopTextRef}
                  key={page.id}
                  contentEditable={
                    activeTool === "type"
                  }
                  suppressContentEditableWarning
                  onInput={() =>
                    handleTextInput(
                      desktopTextRef
                    )
                  }
                  className="relative w-[260px] md:w-[290px] lg:w-[320px] rounded-[3px] shadow-[0_15px_45px_rgba(75,56,40,0.12)] outline-none transition-all duration-300 flex items-center justify-center px-8 py-10 text-center whitespace-pre-wrap leading-[1.8] text-[15px] md:text-[16px]"
                  style={{
                    height:
                      selectedSize.height,
                    fontFamily:
                      selectedFont?.family,
                    filter:
                      selectedFilter?.filter ??
                      "none",
                    ...cardBackground,
                  }}
                >

                  {page.content}

                  {page.sticker && (
                    <span className="absolute bottom-5 right-5 text-2xl text-[#4B3828]">
                      {page.sticker}
                    </span>
                  )}

                </div>

              </div>

              {/* =================================================
                  PAGE CAROUSEL
              ================================================= */}

              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">

                <div className="flex items-center gap-3">

                  <button
                    disabled={currentPage === 0}
                    onClick={() =>
                      setCurrentPage(
                        (previous) =>
                          Math.max(
                            previous - 1,
                            0
                          )
                      )
                    }
                    className="w-6 h-6 rounded-full border border-[#6B4A36]/20 flex items-center justify-center disabled:opacity-25 hover:bg-white"
                  >
                    <ChevronLeft size={40} />
                  </button>

                  <div className="flex items-center gap-1.5">

                    {pages.map(
                      (item, index) => (
                        <button
                          key={item.id}
                          onClick={() =>
                            setCurrentPage(
                              index
                            )
                          }
                          className={`rounded-full transition-all ${
                            index ===
                            currentPage
                              ? "w-5 h-1.5 bg-[#4B3828]"
                              : "w-1.5 h-1.5 bg-[#CBB8A9]"
                          }`}
                        />
                      )
                    )}

                  </div>

                  <button
                    disabled={
                      currentPage ===
                      pages.length - 1
                    }
                    onClick={() =>
                      setCurrentPage(
                        (previous) =>
                          Math.min(
                            previous + 1,
                            pages.length - 1
                          )
                      )
                    }
                    className="w-6 h-6 rounded-full border border-[#6B4A36]/20 flex items-center justify-center disabled:opacity-25 hover:bg-white"
                  >
                    <ChevronRight size={22} />
                  </button>

                </div>

                {/* ADD PAGE */}

                {pages.length <
                  MAX_PAGES ? (
                  <button
                    onClick={addPage}
                    className="flex items-center gap-1.5 rounded-full border border-[#6B4A36]/20 px-3 py-1.5 text-[10px] text-[#6B4A36] hover:bg-white transition"
                  >
                    <Plus size={14} />

                    Add page
                  </button>
                ) : (
                  <span className="text-[8px] text-[#A48772]">
                    3 pages maximum
                  </span>
                )}

              </div>

              {/* REMOVE CURRENT PAGE */}

              {pages.length > 1 && (
                <button
                  onClick={() =>
                    removePage(currentPage)
                  }
                  className="absolute bottom-6 right-5 text-[#A48772] hover:text-[#4B3828]"
                  title="Remove page"
                >
                  <X size={13} />
                </button>
              )}

            </div>

            {/* =================================================
                RIGHT — TOOLS + OPTIONS
            ================================================= */}

            <div className="min-w-0 flex flex-col p-4 bg-[#665648]">

              {/* TOOLS */}

              <div className="shrink-0">

                <div className="flex items-center justify-between mb-2">

                  <div className="text-amber-50">
                    <p className="text-[8px] uppercase tracking-[0.25em] text-[#98745C]">
                      Tools
                    </p>

                    <h2 className="text-sm font-medium">
                      Customize
                    </h2>
                  </div>

                </div>

                {/* TOOL CAROUSEL */}

                <div className="flex items-center gap-2">

                  {tools.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() =>
                        selectTool(
                          tool.id
                        )
                      }
                      className={`flex-1 min-w-0 h-[58px] rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                        activeTool ===
                        tool.id
                          ? "bg-[#4B3828] text-white border-[#4B3828]"
                          : "bg-white text-[#6B4A36] border-[#6B4A36]/15 hover:bg-white"
                      }`}
                    >

                      {tool.icon}

                      <span className="text-[8px] truncate max-w-full px-1">
                        {tool.label}
                      </span>

                    </button>
                  ))}

                </div>

              </div>

              {/* =================================================
                  OPTIONS AREA
              ================================================= */}

              <div className="flex-1 min-h-0 mt-3 rounded-xl border border-[#6B4A36]/12 bg-[#4B3828] overflow-hidden">

                {activeTool ===
                  "background" && (
                  <BackgroundOptions
                    mode={backgroundMode}
                    setMode={
                      setBackgroundMode
                    }
                    background={
                      page.background
                    }
                    setBackground={(
                      value
                    ) =>
                      updatePage({
                        background:
                          value,
                        uploadedImage:
                          null,
                      })
                    }
                    onUpload={() =>
                      fileInputRef.current?.click()
                    }
                    templateOffset={
                      templateOffset
                    }
                    setTemplateOffset={
                      setTemplateOffset
                    }
                    colorOffset={
                      colorOffset
                    }
                    setColorOffset={
                      setColorOffset
                    }
                  />
                )}

                {activeTool === "type" && (
                  <TypeOptions />
                )}

                {activeTool === "fonts" && (
                  <FontOptions
                    selected={
                      page.fontId
                    }
                    onSelect={(
                      id
                    ) =>
                      updatePage({
                        fontId: id,
                      })
                    }
                    offset={
                      fontOffset
                    }
                    setOffset={
                      setFontOffset
                    }
                  />
                )}

                {activeTool === "filters" && (
                  <FilterOptions
                    selected={
                      page.filterId
                    }
                    onSelect={(
                      id
                    ) =>
                      updatePage({
                        filterId: id,
                      })
                    }
                    offset={
                      filterOffset
                    }
                    setOffset={
                      setFilterOffset
                    }
                  />
                )}

                {activeTool === "size" && (
                  <SizeOptions
                    selected={page.size}
                    onSelect={(
                      id
                    ) =>
                      updatePage({
                        size: id,
                      })
                    }
                  />
                )}

                {activeTool ===
                  "stickers" && (
                  <StickerOptions
                    selected={
                      page.sticker
                    }
                    onSelect={(
                      sticker
                    ) =>
                      updatePage({
                        sticker,
                      })
                    }
                    offset={
                      stickerOffset
                    }
                    setOffset={
                      setStickerOffset
                    }
                  />
                )}

                {activeTool === "effects" && (
                  <EffectOptions
                    offset={
                      effectOffset
                    }
                    setOffset={
                      setEffectOffset
                    }
                  />
                )}

              </div>

            </div>

          </div>

          {/* =================================================
              MOBILE
          ================================================= */}

          <div className="flex min-[851px]:hidden h-full flex-col bg-white">

            {/* MOBILE CARD AREA */}

            <div className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-3">

              <div className="relative flex items-center justify-center max-h-full max-w-full">

                <div
                  ref={mobileTextRef}
                  key={page.id}
                  contentEditable={
                    activeTool === "type"
                  }
                  suppressContentEditableWarning
                  onInput={() =>
                    handleTextInput(
                      mobileTextRef
                    )
                  }
                  className="relative w-[210px] xs:w-[220px] sm:w-[240px] rounded-[2px] shadow-[0_12px_35px_rgba(75,56,40,0.13)] outline-none flex items-center justify-center px-6 py-8 text-center whitespace-pre-wrap leading-[1.7] text-[13px] sm:text-[14px]"
                  style={{
                    height:
                      selectedSize.id ===
                      "small"
                        ? 260
                        : selectedSize.id ===
                          "medium"
                        ? 330
                        : selectedSize.id ===
                          "large"
                        ? 390
                        : 440,
                    fontFamily:
                      selectedFont?.family,
                    filter:
                      selectedFilter?.filter ??
                      "none",
                    ...cardBackground,
                  }}
                >

                  {page.content}

                  {page.sticker && (
                    <span className="absolute bottom-4 right-4 text-xl">
                      {page.sticker}
                    </span>
                  )}

                </div>

              </div>

              {/* PAGE CONTROLS */}

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">

                <button
                  disabled={
                    currentPage === 0
                  }
                  onClick={() =>
                    setCurrentPage(
                      (previous) =>
                        Math.max(
                          previous - 1,
                          0
                        )
                    )
                  }
                  className="w-7 h-7 rounded-full border border-[#6B4A36]/20 flex items-center justify-center bg-white disabled:opacity-20"
                >
                  <ChevronLeft size={22} />
                </button>

                <div className="flex gap-1.5">

                  {pages.map(
                    (item, index) => (
                      <button
                        key={item.id}
                        onClick={() =>
                          setCurrentPage(
                            index
                          )
                        }
                        className={`transition-all rounded-full ${
                          index ===
                          currentPage
                            ? "w-5 h-1.5 bg-[#4B3828]"
                            : "w-1.5 h-1.5 bg-[#CBB8A9]"
                        }`}
                      />
                    )
                  )}

                </div>

                <button
                  disabled={
                    currentPage ===
                    pages.length - 1
                  }
                  onClick={() =>
                    setCurrentPage(
                      (previous) =>
                        Math.min(
                          previous + 1,
                          pages.length - 1
                        )
                    )
                  }
                  className="w-7 h-7 rounded-full border border-[#6B4A36]/20 flex items-center justify-center bg-white disabled:opacity-20"
                >
                  <ChevronRight size={22} />
                </button>

              </div>

            </div>

            {/* MOBILE EDITOR */}

            <div className="relative shrink-0 border-t border-[#6B4A36]/10 bg-white">

              {/* OPTIONS */}

              <div className="h-[118px] px-2 pt-2">

                <MobileOptions
                  activeTool={activeTool}
                  backgroundMode={
                    backgroundMode
                  }
                  setBackgroundMode={
                    setBackgroundMode
                  }
                  page={page}
                  updatePage={updatePage}
                  onUpload={() =>
                    fileInputRef.current?.click()
                  }
                  templateOffset={
                    templateOffset
                  }
                  setTemplateOffset={
                    setTemplateOffset
                  }
                  colorOffset={colorOffset}
                  setColorOffset={
                    setColorOffset
                  }
                  fontOffset={
                    fontOffset
                  }
                  setFontOffset={
                    setFontOffset
                  }
                  filterOffset={
                    filterOffset
                  }
                  setFilterOffset={
                    setFilterOffset
                  }
                  stickerOffset={
                    stickerOffset
                  }
                  setStickerOffset={
                    setStickerOffset
                  }
                  effectOffset={
                    effectOffset
                  }
                  setEffectOffset={
                    setEffectOffset
                  }
                />

              </div>

              {/* TOOLBAR */}

              <div className="h-[66px] border-t border-[#6B4A36]/10 px-2 flex items-center justify-center">

                <div className="w-full max-w-[500px] grid grid-cols-7 gap-1">

                  {tools.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() =>
                        selectTool(
                          tool.id
                        )
                      }
                      className={`h-[54px] rounded-lg flex flex-col items-center justify-center gap-1 transition ${
                        activeTool ===
                        tool.id
                          ? "bg-[#4B3828] text-white"
                          : "bg-white text-[#6B4A36]"
                      }`}
                    >

                      <span className="[&>svg]:w-[18px] [&>svg]:h-[18px]">
                        {tool.icon}
                      </span>

                      <span className="text-[7px] leading-none">
                        {tool.label}
                      </span>

                    </button>
                  ))}

                </div>

              </div>

              {/* ADD PAGE */}

              {pages.length <
                MAX_PAGES && (
                <div className="absolute bottom-2 right-2">

                  <button
                    onClick={addPage}
                    className="w-7 h-7 rounded-full bg-[#4B3828] text-white flex items-center justify-center shadow-sm"
                  >
                    <Plus size={14} />
                  </button>

                </div>
              )}

            </div>

          </div>

        </div>

      </section>

      {/* HIDDEN UPLOAD */}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUpload}
      />

    </main>
  );
}

/* =========================================================
   MOBILE OPTIONS
========================================================= */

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
  effectOffset,
  setEffectOffset,
}: any) {
  if (activeTool === "background") {
    return (
      <BackgroundOptions
        mode={backgroundMode}
        setMode={setBackgroundMode}
        background={page.background}
        setBackground={(value: string) =>
          updatePage({
            background: value,
            uploadedImage: null,
          })
        }
        onUpload={onUpload}
        templateOffset={
          templateOffset
        }
        setTemplateOffset={
          setTemplateOffset
        }
        colorOffset={colorOffset}
        setColorOffset={
          setColorOffset
        }
      />
    );
  }

  if (activeTool === "type") {
    return <TypeOptions />;
  }

  if (activeTool === "fonts") {
    return (
      <FontOptions
        selected={page.fontId}
        onSelect={(id) =>
          updatePage({
            fontId: id,
          })
        }
        offset={fontOffset}
        setOffset={setFontOffset}
      />
    );
  }

  if (activeTool === "filters") {
    return (
      <FilterOptions
        selected={page.filterId}
        onSelect={(id) =>
          updatePage({
            filterId: id,
          })
        }
        offset={filterOffset}
        setOffset={setFilterOffset}
      />
    );
  }

  if (activeTool === "size") {
    return (
      <SizeOptions
        selected={page.size}
        onSelect={(id) =>
          updatePage({
            size: id,
          })
        }
      />
    );
  }

  if (activeTool === "stickers") {
    return (
      <StickerOptions
        selected={page.sticker}
        onSelect={(sticker) =>
          updatePage({
            sticker,
          })
        }
        offset={stickerOffset}
        setOffset={setStickerOffset}
      />
    );
  }

  return (
    <EffectOptions
      offset={effectOffset}
      setOffset={setEffectOffset}
    />
  );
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
  setMode: (
    mode: BackgroundMode
  ) => void;
  background: string;
  setBackground: (
    value: string
  ) => void;
  onUpload: () => void;
  templateOffset: number;
  setTemplateOffset: (
    value: number
  ) => void;
  colorOffset: number;
  setColorOffset: (
    value: number
  ) => void;
}) {
  /* MAIN */

  if (mode === "main") {
    return (
      <div className="h-full flex flex-col justify-center p-3 min-[851px]:p-5 bg-white">

        <div className="mb-3 min-[851px]:mb-4">

          <p className="text-[7px] min-[851px]:text-[8px] uppercase tracking-[0.25em] text-[#98745C]">
            Edit
          </p>

          <h3 className="text-sm min-[851px]:text-base font-medium">
            Background
          </h3>

        </div>

        <div className="grid grid-cols-3 gap-2 min-[851px]:gap-3">

          <SmallChoice
            icon={
              <ImagePlus
                size={16}
              />
            }
            label="Templates"
            onClick={() =>
              setMode(
                "templates"
              )
            }
          />

          <SmallChoice
            icon={
              <Palette
                size={16}
              />
            }
            label="Colors"
            onClick={() =>
              setMode("colors")
            }
          />

          <SmallChoice
            icon={
              <Upload
                size={16}
              />
            }
            label="Upload"
            onClick={onUpload}
          />

        </div>

      </div>
    );
  }

  /* TEMPLATES */

  if (mode === "templates") {
    const visible =
      templates.slice(
        templateOffset,
        templateOffset + 4
      );

    return (
      <OptionCarousel
        title="Templates"
        back={() =>
          setMode("main")
        }
        canLeft={
          templateOffset > 0
        }
        canRight={
          templateOffset + 4 <
          templates.length
        }
        left={() =>
          setTemplateOffset(
            Math.max(
              templateOffset - 1,
              0
            )
          )
        }
        right={() =>
          setTemplateOffset(
            templateOffset + 1
          )
        }
      >

        {visible.map(
          (template) => (
            <button
              key={template.id}
              onClick={() =>
                setBackground(
                  template.background
                )
              }
              className="h-[70px] min-[851px]:h-[110px] min-w-0 rounded-lg min-[851px]:rounded-xl overflow-hidden border border-[#6B4A36]/12 hover:border-[#4B3828] transition relative"
              style={{
                background:
                  template.background,
              }}
            >

              <span className="absolute bottom-0 inset-x-0 bg-white/80 backdrop-blur-sm py-1 min-[851px]:py-1.5 text-[7px] min-[851px]:text-[8px]">
                {template.name}
              </span>

            </button>
          )
        )}

      </OptionCarousel>
    );
  }

  /* COLORS */

  if (mode === "colors") {
    const visible =
      colors.slice(
        colorOffset,
        colorOffset + 12
      );

    return (
      <OptionCarousel
        title="Colors"
        back={() =>
          setMode("main")
        }
        canLeft={
          colorOffset > 0
        }
        canRight={
          colorOffset + 12 <
          colors.length
        }
        left={() =>
          setColorOffset(
            Math.max(
              colorOffset - 1,
              0
            )
          )
        }
        right={() =>
          setColorOffset(
            colorOffset + 1
          )
        }
      >

        <div className="grid grid-cols-6 min-[851px]:grid-cols-6 gap-2 min-[851px]:gap-3 w-full">

          {visible.map(
            (color) => (
              <button
                key={color}
                title={color}
                onClick={() =>
                  setBackground(
                    color
                  )
                }
                className={`w-full aspect-square rounded-full border transition hover:scale-105 ${
                  background === color
                    ? "border-[#4B3828] ring-2 ring-[#4B3828]/15"
                    : "border-[#6B4A36]/15"
                }`}
                style={{
                  backgroundColor:
                    color,
                }}
              />
            )
          )}

        </div>

      </OptionCarousel>
    );
  }

  /* UPLOAD */

  return (
    <div className="h-full flex flex-col justify-center p-3 min-[851px]:p-5 bg-white">

      <div className="flex items-center justify-between mb-3 min-[851px]:mb-4">

        <button
          onClick={() =>
            setMode("main")
          }
          className="flex items-center gap-1 text-[8px] min-[851px]:text-[9px] text-[#6B4A36]"
        >
          <ChevronLeft
            size={12}
            className="min-[851px]:w-[13px] min-[851px]:h-[13px]"
          />
          Background
        </button>

        <span className="text-[8px] uppercase tracking-[0.2em] text-[#98745C]">
          Upload
        </span>

      </div>

      <button
        onClick={onUpload}
        className="h-[75px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border border-dashed border-[#6B4A36]/25 bg-white hover:bg-white transition flex items-center justify-center gap-2 min-[851px]:gap-3"
      >

        <Upload
          size={16}
          className="min-[851px]:w-[18px] min-[851px]:h-[18px] text-[#6B4A36]"
        />

        <div className="text-left">

          <p className="text-[10px] min-[851px]:text-xs">
            Upload an image
          </p>

          <p className="text-[7px] min-[851px]:text-[8px] text-[#98745C]">
            JPG, PNG or WEBP
          </p>

        </div>

      </button>

    </div>
  );
}

/* =========================================================
   TYPE
========================================================= */

function TypeOptions() {
  return (
    <div className="h-full flex items-center justify-center text-center px-4 bg-white">

      <div>

        <Type
          size={19}
          className="mx-auto mb-2 min-[851px]:mb-3 min-[851px]:w-[22px] min-[851px]:h-[22px] text-[#6B4A36]"
        />

        <p className="text-[10px] min-[851px]:text-sm font-medium">
          <span className="min-[851px]:hidden">
            Tap the card and start writing
          </span>

          <span className="hidden min-[851px]:inline">
            Write directly on your card
          </span>
        </p>

        <p className="text-[7px] min-[851px]:text-[9px] text-[#98745C] mt-1">
          <span className="min-[851px]:hidden">
            Your words appear directly on
            the card.
          </span>

          <span className="hidden min-[851px]:inline">
            Select Type, then click inside
            the card and start writing.
          </span>
        </p>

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
  setOffset: (
    value: number
  ) => void;
}) {
  const visible =
    fonts.slice(
      offset,
      offset + 4
    );

  return (
    <OptionCarousel
      title="Fonts"
      canLeft={offset > 0}
      canRight={
        offset + 4 <
        fonts.length
      }
      left={() =>
        setOffset(
          Math.max(
            offset - 1,
            0
          )
        )
      }
      right={() =>
        setOffset(
          offset + 1
        )
      }
    >

      {visible.map((font) => (
        <button
          key={font.id}
          onClick={() =>
            onSelect(font.id)
          }
          className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border transition ${
            selected === font.id
              ? "border-[#4B3828] bg-[#F8F4F0] min-[851px]:bg-white"
              : "border-[#6B4A36]/12 bg-white hover:bg-white"
          }`}
        >

          <span
            className="text-2xl min-[851px]:text-3xl"
            style={{
              fontFamily:
                font.family,
            }}
          >
            Aa
          </span>

          <span className="block mt-1 min-[851px]:mt-2 text-[7px] min-[851px]:text-[8px]">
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
  setOffset: (
    value: number
  ) => void;
}) {
  const visible =
    filters.slice(
      offset,
      offset + 4
    );

  return (
    <OptionCarousel
      title="Filters"
      canLeft={offset > 0}
      canRight={
        offset + 4 <
        filters.length
      }
      left={() =>
        setOffset(
          Math.max(
            offset - 1,
            0
          )
        )
      }
      right={() =>
        setOffset(
          offset + 1
        )
      }
    >

      {visible.map((filter) => (
        <button
          key={filter.id}
          onClick={() =>
            onSelect(filter.id)
          }
          className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border transition ${
            selected === filter.id
              ? "border-[#4B3828] bg-[#F8F4F0] min-[851px]:bg-white"
              : "border-[#6B4A36]/12 bg-white"
          }`}
        >

          <div
            className="mx-auto w-[38px] h-[38px] min-[851px]:w-[55px] min-[851px]:h-[55px] rounded-lg bg-[#D8C8BA]"
            style={{
              filter:
                filter.filter,
            }}
          />

          <span className="block mt-1 min-[851px]:mt-2 text-[7px] min-[851px]:text-[8px]">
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
  onSelect: (
    id: SizeType
  ) => void;
}) {
  return (
    <div className="h-full flex flex-col justify-center px-3 min-[851px]:px-5 bg-white">

      <OptionTitle title="Size" />

      <div className="grid grid-cols-4 gap-2 min-[851px]:gap-3 mt-3 min-[851px]:mt-4">

        {sizes.map((size) => (
          <button
            key={size.id}
            onClick={() =>
              onSelect(size.id)
            }
            className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border flex flex-col items-center justify-center gap-1 min-[851px]:gap-2 transition ${
              selected === size.id
                ? "border-[#4B3828] bg-[#F8F4F0] min-[851px]:bg-white"
                : "border-[#6B4A36]/12 bg-white"
            }`}
          >

            <div
              className="w-6 min-[851px]:w-8 border border-[#6B4A36] rounded-sm"
              style={{
                height:
                  size.id ===
                  "small"
                    ? 22
                    : size.id ===
                      "medium"
                    ? 32
                    : size.id ===
                      "large"
                    ? 42
                    : 52,
              }}
            />

            <span className="text-[7px] min-[851px]:text-[8px]">
              {size.label}
            </span>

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
  onSelect: (
    value: string
  ) => void;
  offset: number;
  setOffset: (
    value: number
  ) => void;
}) {
  const visible =
    stickers.slice(
      offset,
      offset + 4
    );

  return (
    <OptionCarousel
      title="Stickers"
      canLeft={offset > 0}
      canRight={
        offset + 4 <
        stickers.length
      }
      left={() =>
        setOffset(
          Math.max(
            offset - 1,
            0
          )
        )
      }
      right={() =>
        setOffset(
          offset + 1
        )
      }
    >

      {visible.map((sticker) => (
        <button
          key={sticker.id}
          onClick={() =>
            onSelect(
              sticker.value
            )
          }
          className={`h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border flex flex-col items-center justify-center gap-1 min-[851px]:gap-2 transition ${
            selected ===
            sticker.value
              ? "border-[#4B3828] bg-[#F8F4F0] min-[851px]:bg-white"
              : "border-[#6B4A36]/12 bg-white"
          }`}
        >

          <span className="text-2xl min-[851px]:text-3xl">
            {sticker.value}
          </span>

          <span className="text-[7px] min-[851px]:text-[8px]">
            {sticker.name}
          </span>

        </button>
      ))}

    </OptionCarousel>
  );
}

/* =========================================================
   EFFECTS
========================================================= */

function EffectOptions({
  offset,
  setOffset,
}: {
  offset: number;
  setOffset: (
    value: number
  ) => void;
}) {
  const visible =
    effects.slice(
      offset,
      offset + 4
    );

  return (
    <OptionCarousel
      title="Effects"
      canLeft={offset > 0}
      canRight={
        offset + 4 <
        effects.length
      }
      left={() =>
        setOffset(
          Math.max(
            offset - 1,
            0
          )
        )
      }
      right={() =>
        setOffset(
          offset + 1
        )
      }
    >

      {visible.map((effect) => (
        <button
          key={effect}
          className="h-[70px] min-[851px]:h-[110px] rounded-lg min-[851px]:rounded-xl border border-[#6B4A36]/12 bg-white hover:bg-white transition flex flex-col items-center justify-center gap-1 min-[851px]:gap-2"
        >

          <Sparkles
            size={17}
            className="min-[851px]:w-[19px] min-[851px]:h-[19px] text-[#6B4A36]"
          />

          <span className="text-[7px] min-[851px]:text-[8px]">
            {effect}
          </span>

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
    <div className="h-full flex flex-col px-2.5 py-2 min-[851px]:p-5 bg-white">

      {/* HEADER */}

      <div className="flex items-center justify-between mb-2 min-[851px]:mb-4">

        <div className="flex items-center gap-1.5 min-[851px]:gap-2">

          {back && (
            <button
              onClick={back}
              className="w-5 h-5 min-[851px]:w-6 min-[851px]:h-6 rounded-full border border-[#6B4A36]/15 bg-white flex items-center justify-center hover:bg-white"
            >
              <ChevronLeft
                size={11}
                className="min-[851px]:w-[13px] min-[851px]:h-[13px]"
              />
            </button>
          )}

          <div>

            <p className="text-[7px] min-[851px]:text-[8px] uppercase tracking-[0.2em] min-[851px]:tracking-[0.25em] text-[#98745C]">
              Edit
            </p>

            <h3 className="text-[10px] min-[851px]:text-sm font-medium">
              {title}
            </h3>

          </div>

        </div>

        <div className="flex gap-1">

          <button
            disabled={!canLeft}
            onClick={left}
            className="w-6 h-6 min-[851px]:w-7 min-[851px]:h-7 rounded-full border border-[#6B4A36]/15 bg-white flex items-center justify-center disabled:opacity-20 hover:bg-white"
          >
            <ChevronLeft
              size={12}
              className="min-[851px]:w-[14px] min-[851px]:h-[14px]"
            />
          </button>

          <button
            disabled={!canRight}
            onClick={right}
            className="w-6 h-6 min-[851px]:w-7 min-[851px]:h-7 rounded-full border border-[#6B4A36]/15 bg-white flex items-center justify-center disabled:opacity-20 hover:bg-white"
          >
            <ChevronRight
              size={12}
              className="min-[851px]:w-[14px] min-[851px]:h-[14px]"
            />
          </button>

        </div>

      </div>

      {/* OPTIONS */}

      <div className="flex-1 flex items-center min-h-0">

        <div className="grid grid-cols-4 gap-1.5 min-[851px]:gap-3 w-full">
          {children}
        </div>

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
      className="h-[65px] min-[851px]:h-[95px] rounded-lg min-[851px]:rounded-xl border border-[#6B4A36]/12 bg-white hover:bg-white transition flex flex-col items-center justify-center gap-1 min-[851px]:gap-2"
    >

      <span className="text-[#6B4A36]">
        {icon}
      </span>

      <span className="text-[8px] min-[851px]:text-[9px]">
        {label}
      </span>

    </button>
  );
}

/* =========================================================
   OPTION TITLE
========================================================= */

function OptionTitle({
  title,
}: {
  title: string;
}) {
  return (
    <div>

      <p className="text-[7px] min-[851px]:text-[8px] uppercase tracking-[0.2em] min-[851px]:tracking-[0.25em] text-[#98745C]">
        Edit
      </p>

      <h3 className="text-[10px] min-[851px]:text-sm font-medium">
        {title}
      </h3>

    </div>
  );
}