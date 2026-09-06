type ShayariCardProps = {
  content: string;
  author: string;
  type?: "shayari" | "quote" | "poem";
  mood?: string;
};

type MoodTheme = {
  card: string;
  text: string;
  author: string;
  muted: string;
  border: string;
  iconBg: string;
};

const moodThemes: Record<string, MoodTheme> = {
  ishq: {
    card: "#D9A7A0",
    text: "#542F32",
    author: "#63393B",
    muted: "#805457",
    border: "#9B6868",
    iconBg: "#E8C5C1",
  },

  dard: {
    card: "#AEBCC5",
    text: "#293840",
    author: "#344851",
    muted: "#5B6C74",
    border: "#71858E",
    iconBg: "#C9D3D8",
  },

  sukoon: {
    card: "#B8C4A5",
    text: "#35402D",
    author: "#46543B",
    muted: "#68755D",
    border: "#7F8E70",
    iconBg: "#D1D8C4",
  },

  khamoshi: {
    card: "#B9B1C4",
    text: "#393343",
    author: "#4A4255",
    muted: "#6D6578",
    border: "#81778D",
    iconBg: "#D4CEDB",
  },

  umeed: {
    card: "#D8BC82",
    text: "#4D3A20",
    author: "#604A28",
    muted: "#806A42",
    border: "#A58A56",
    iconBg: "#E9D8AD",
  },

  yaadein: {
    card: "#C8AE8D",
    text: "#493729",
    author: "#5D4634",
    muted: "#7A624C",
    border: "#987B5D",
    iconBg: "#DFCCB1",
  },
};

const defaultTheme: MoodTheme = {
  card: "#C8A26E",
  text: "#4B3628",
  author: "#5A4030",
  muted: "#987965",
  border: "#8B674F",
  iconBg: "#EADBC5",
};

export default function ShayariCard({
  content,
  author,
  type = "shayari",
  mood = "",
}: ShayariCardProps) {
  const theme =
    moodThemes[mood.toLowerCase()] ?? defaultTheme;

  return (
    <article
      style={{
        backgroundColor: theme.card,
        color: theme.text,
        borderColor: `${theme.border}99`,
      }}
      className="
        group
        mb-5
        break-inside-avoid
        overflow-hidden
        rounded-[18px]
        border
        shadow-[0_4px_18px_rgba(91,61,43,0.07)]
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-[0_8px_25px_rgba(91,61,43,0.12)]
        
        even:hover:translate-y-6
      "
    >
      {/* Shayari Content */}
      <div
        className="
          flex
          min-h-[280px]
          items-center
           bg-white
          justify-center
          px-6
          py-10
          sm:min-h-[310px]
          sm:px-7
        "
      >
        <p
          style={{
            color: theme.text,
          }}
          className="
            whitespace-pre-line\
           
            text-center
            font-serif
            text-[17px]
            leading-[1.9]
            tracking-[0.01em]
            sm:text-[18px]
          "
        >
          {content}
        </p>
      </div>

      {/* Footer */}
      <div
        style={{
          borderColor: `${theme.border}55`,
        }}
        className="
          flex
          items-center
          justify-between
          border-t
          px-5
          py-4
        "
      >
        {/* Author */}
        <div className="flex items-center gap-2.5">
          <div
            style={{
              backgroundColor: theme.iconBg,
              borderColor: `${theme.border}66`,
              color: theme.author,
            }}
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-full
              border
              text-xs
            "
          >
            ✦
          </div>

          <div>
            <p
              style={{
                color: theme.author,
              }}
              className="text-[13px] font-medium"
            >
              {author}
            </p>

            <p
              style={{
                color: theme.muted,
              }}
              className="
                mt-0.5
                text-[10px]
                uppercase
                tracking-[0.16em]
              "
            >
              {type}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            aria-label="Like"
            style={{
              color: theme.muted,
            }}
            className="
              text-[20px]
              leading-none
              transition
              duration-200
              hover:scale-110
              hover:opacity-70
            "
          >
            ♡
          </button>

          <button
            aria-label="Comment"
            style={{
              color: theme.muted,
            }}
            className="
              text-[17px]
              leading-none
              transition
              duration-200
              hover:scale-110
              hover:opacity-70
            "
          >
            💬
          </button>
        </div>
      </div>
    </article>
  );
}