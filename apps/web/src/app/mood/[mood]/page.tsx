import MoodFeed from "@/components/MoodFeed";
import FallingLeaves from "@/components/FallingLeaves";
import Sidebar from "@/components/Sidebar";
import { API_BASE_URL, type Paginated, type PostData } from "@/lib/api";
import { apiMoodFor } from "@/lib/moods";

const PAGE_SIZE = 20;

type MoodPageProps = {
  params: Promise<{
    mood: string;
  }>;
  searchParams: Promise<{
    refresh?: string;
  }>;
};

const moodBackgrounds: Record<string, string> = {
  ishq: "#580C19",
  dard: "#D9E0E5",
  sukoon: "#E4E6D8",
  khamoshi: "#DDD9E2",
  umeed: "#F1E2C5",
  yaadein: "#E8DCCB",
  khushi: "#F3E3B8",
  dosti: "#E6D8C3",
};

async function fetchFirstPage(apiMood: string): Promise<PostData[]> {
  const query = new URLSearchParams({
    page: "1",
    limit: String(PAGE_SIZE),
  });

  if (apiMood) {
    query.set("mood", apiMood);
  }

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

export default async function MoodPage({
  params,
  searchParams,
}: MoodPageProps) {
  const { mood } = await params;
  const { refresh } = await searchParams;

  const currentMood = mood.toLowerCase();

  // HOME is treated as a special case
  const isHome = currentMood === "home";

  // Map the poetic URL slug to an API mood ("", means no filter → all posts)
  const apiMood = isHome ? "" : apiMoodFor(currentMood);

  const initialPosts = await fetchFirstPage(apiMood);

  // Background
  const backgroundColor = isHome
    ? "#ffffff"
    : moodBackgrounds[currentMood] ?? "#ffffff";

  return (
    <div className="min-h-screen">

      {/* LEFT SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main
        className="
          relative
          min-h-screen
          ml-[80px]
          px-4
          pb-24
          pt-8
          transition-colors
          duration-500
          md:px-8
        "
        style={{
          backgroundColor,
          color: "#4b3628",
        }}
      >

        {/* Feed */}
        <div className="relative z-10">

          {/* Fixed falling leaves background */}
          <FallingLeaves />

          <MoodFeed
            key={isHome ? refresh : mood}
            mood={isHome ? "home" : mood}
            apiMood={apiMood}
            initialPosts={initialPosts}
          />
        </div>

      </main>
    </div>
  );
}