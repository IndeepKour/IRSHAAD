import MoodFeed from "@/components/MoodFeed";
import Sidebar from "@/components/Sidebar";
import { API_BASE_URL, type Paginated, type PostData } from "@/lib/api";

const PAGE_SIZE = 20;

const TYPE_INFO: Record<string, { title: string; subtitle: string }> = {
  shayari: {
    title: "Shayari",
    subtitle: "Two-liners that land straight in the heart.",
  },
  poem: {
    title: "Poems",
    subtitle: "For the feelings that need a bit more room.",
  },
  quote: {
    title: "Quotes",
    subtitle: "Short lines worth saving for later.",
  },
};

type TypePageProps = {
  params: Promise<{
    type: string;
  }>;
};

async function fetchFirstPage(type: string): Promise<PostData[]> {
  const query = new URLSearchParams({
    page: "1",
    limit: String(PAGE_SIZE),
    type,
  });

  try {
    const res = await fetch(`${API_BASE_URL}/posts?${query.toString()}`, {
      cache: "no-store",
    });

    if (!res.ok) return [];

    const data = (await res.json()) as Paginated<PostData>;

    return data.data ?? [];
  } catch {
    return [];
  }
}

export default async function TypePage({ params }: TypePageProps) {
  const { type } = await params;

  const slug = type.toLowerCase();
  const info = TYPE_INFO[slug] ?? {
    title: slug.charAt(0).toUpperCase() + slug.slice(1),
    subtitle: "",
  };

  const initialPosts = await fetchFirstPage(slug);

  return (
    <div className="min-h-screen">
      <Sidebar />

      <main className="relative ml-[80px] min-h-screen px-4 pb-24 pt-10 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10">
            <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-[#91867d]">
              Browse by writing
            </p>

            <h1 className="font-serif text-5xl leading-[0.95] tracking-tight md:text-6xl">
              {info.title}
            </h1>

            <p className="mt-4 text-sm leading-7 text-[#766d66] md:text-base">
              {info.subtitle}
            </p>
          </div>

          {initialPosts.length > 0 ? (
            <MoodFeed
              key={slug}
              mood={slug}
              apiMood=""
              apiType={slug}
              initialPosts={initialPosts}
            />
          ) : (
            <div className="rounded-3xl border border-dashed border-[#d3c8be] px-6 py-16 text-center text-sm text-[#8c8178]">
              No {slug} written yet. The first piece is waiting to be published.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}