import MoodFeed from "@/components/MoodFeed";
import FallingLeaves from "@/components/FallingLeaves";
import Sidebar from "@/components/Sidebar";

const posts = [
  {
    id: 1,
    content: `कुछ लोग हमारी ज़िंदगी में
इतने ख़ास होते हैं,
कि उनके बिना
सब कुछ होते हुए भी
कुछ अधूरा लगता है।`,
    author: "Irshaad",
    type: "shayari" as const,
  },
  {
    id: 2,
    content: `Sometimes the heart needs
more time to accept
what the mind
already knows.`,
    author: "Words Unspoken",
    type: "quote" as const,
  },
  {
    id: 3,
    content: `हमने चुप रहना सीख लिया,
क्योंकि हर दर्द को
लफ़्ज़ों में बयां करना
ज़रूरी नहीं होता।`,
    author: "Aarav",
    type: "shayari" as const,
  },
  {
    id: 4,
    content: `And one day,
you will understand
why everything
had to fall apart.`,
    author: "Unknown",
    type: "quote" as const,
  },
  {
    id: 5,
    content: `रातें आज भी गुजर जाती हैं,
बस फर्क इतना है,
पहले बातें करते थे,
अब यादें करते हैं।`,
    author: "Musafir",
    type: "shayari" as const,
  },
  {
    id: 6,
    content: `Maybe healing isn't
about forgetting.

Maybe it's about remembering
without breaking.`,
    author: "Silent Soul",
    type: "quote" as const,
  },
  {
    id: 7,
    content: `तुम्हें खोने का डर
आज भी है,
बस अब तुम्हें पाने की
ज़िद नहीं रही।`,
    author: "Irshaad",
    type: "shayari" as const,
  },
  {
    id: 8,
    content: `तुम्हें खोने का डर
आज भी है,
बस अब तुम्हें पाने की
ज़िद नहीं रही।`,
    author: "Irshaad",
    type: "shayari" as const,
  },
  {
    id: 9,
    content: `तुम्हें खोने का डर
आज भी है,
बस अब तुम्हें पाने की
ज़िद नहीं रही।`,
    author: "Irshaad",
    type: "shayari" as const,
  },
  {
    id: 10,
    content: `Some endings
don't need closure.

They just need
acceptance.`,
    author: "Unknown",
    type: "quote" as const,
  },
];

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
};

export default async function MoodPage({
  params,
  searchParams,
}: MoodPageProps) {
  const { mood } = await params;
  const { refresh } = await searchParams;

  const currentMood = mood.toLowerCase();

  // HOME is treated as a special case
  const isHome = currentMood === "home";

  // Background
  const backgroundColor = isHome
    ? "#4b3b32"
    : moodBackgrounds[currentMood] ?? "#EFE8DC";

  // Text color
  const textColor = isHome
    ? "#5A4030"
    : "#4b3628";

  return (
    <div className="min-h-screen bg-[#f5efe7]">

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
          color: textColor,
        }}
      >
        

        {/* Feed */}
        <div className="relative z-10">

            {/* Fixed falling leaves background */}
        <FallingLeaves />
        
          <MoodFeed
            key={isHome ? refresh : mood}
            mood={isHome ? "home" : mood}
            initialPosts={posts}
          />
        </div>

      </main>
    </div>
  );
}