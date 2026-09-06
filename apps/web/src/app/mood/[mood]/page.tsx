import ShayariCard from "@/components/ShayariCard";
import FallingLeaves from "@/components/FallingLeaves";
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
};

const moodBackgrounds: Record<string, string> = {
  ishq: "#580C19",
  dard: "#D9E0E5",
  sukoon: "#E4E6D8",
  khamoshi: "#DDD9E2",
  umeed: "#F1E2C5",
  yaadein: "#E8DCCB",
};

export default async function MoodPage({ params }: MoodPageProps) {
  const { mood } = await params;

  const currentMood = mood.toLowerCase();

  const backgroundColor =
    moodBackgrounds[currentMood] ?? "#EFE8DC";

  // 5 columns
  const column1 = posts.filter((_, index) => index % 5 === 0);
  const column2 = posts.filter((_, index) => index % 5 === 1);
  const column3 = posts.filter((_, index) => index % 5 === 2);
  const column4 = posts.filter((_, index) => index % 5 === 3);
  const column5 = posts.filter((_, index) => index % 5 === 4);

  const columns = [
    column1,
    column2,
    column3,
    column4,
    column5,
  ];

  return (
    <main
      className="
        min-h-screen
        px-4
        pb-24
        pt-8
        text-[#4b3628]
        transition-colors
        duration-500
        md:px-8
      "
      style={{
        backgroundColor,
      }}
    >
          <FallingLeaves />
      {/* Desktop - 5 staggered columns */}
      <section
        className="
          mx-auto
          hidden
          max-w-7xl
          grid-cols-5
          gap-4
          xl:grid
        "
      >
        {columns.map((column, columnIndex) => (
          <div
            key={columnIndex}
            className={
              columnIndex === 1 || columnIndex === 3
                ? "translate-y-[20%]"
                : ""
            }
          >
            {column.map((post) => (
              <ShayariCard
                key={post.id}
                content={post.content}
                author={post.author}
                type={post.type}
                mood={mood}
              />
            ))}
          </div>
        ))}
      </section>

      {/* Mobile / Tablet */}
      <section
        className="
          mx-auto
          grid
          max-w-7xl
          grid-cols-1
          gap-4
          sm:grid-cols-2
          lg:grid-cols-3
          xl:hidden
        "
      >
        {posts.map((post) => (
          <ShayariCard
            key={post.id}
            content={post.content}
            author={post.author}
            type={post.type}
            mood={mood}
          />
        ))}
      </section>
    </main>
  );
}