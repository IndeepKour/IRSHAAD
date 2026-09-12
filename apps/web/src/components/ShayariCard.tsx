import {
  Heart,
  MessageCircle,
  Download,
  Bookmark,
} from "lucide-react";

type ShayariCardProps = {
  content: string;
  author: string;
  type?: "shayari" | "quote" | "poem";
  mood?: string;
};

export default function ShayariCard({
  content,
  author,
  type = "shayari",
}: ShayariCardProps) {
  return (
    <article
      className="
        group
        relative
        mb-5
        break-inside-avoid
        overflow-hidden
        rounded-[20px]
        border
        border-[#8B674F]/30
        bg-[#F5EEE4]
        shadow-[0_4px_18px_rgba(91,61,43,0.07)]
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-[0_14px_35px_rgba(91,61,43,0.16)]
      "
    >

      {/* SUBTLE PAPER TEXTURE */}
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-[0.035]
          mix-blend-multiply
          bg-[radial-gradient(circle_at_20%_20%,#5A4438_1px,transparent_1px)]
          bg-[length:18px_18px]
        "
      />

      {/* DECORATIVE CORNER */}
      <div
        className="
          pointer-events-none
          absolute
          right-4
          top-4
          h-8
          w-8
          rounded-full
          border
          border-[#8B674F]/20
          opacity-50
          transition-all
          duration-500
          group-hover:rotate-45
          group-hover:scale-110
        "
      />

      {/* SHAYARI */}
      <div
        className="
          relative
          flex
          min-h-[340px]
          items-center
          justify-center
          px-7
          py-12
          sm:min-h-[340px]
          sm:px-8
        "
      >

        {/* TOP DECORATIVE MARK */}
        <span
          className="
            absolute
            left-1/2
            top-6
            -translate-x-1/2
            text-[18px]
            text-[#8B674F]/45
            transition-all
            duration-300
            group-hover:text-[#5A4438]/70
          "
        >
          ✦
        </span>

        <p
          className="
            whitespace-pre-line
            text-center
            font-serif
            text-[17px]
            leading-[1.9]
            tracking-[0.01em]
            text-[#49382F]
            transition-all
            duration-300
            group-hover:text-[#2F241F]
            sm:text-[18px]
          "
        >
          {content}
        </p>

        {/* TYPE */}
        <span
          className="
            absolute
            bottom-5
            left-1/2
            -translate-x-1/2
            text-[9px]
            uppercase
            tracking-[0.22em]
            text-[#7A6659]/55
            transition-opacity
            duration-300
            group-hover:opacity-0
          "
        >
          {type}
        </span>

      </div>


      {/* HOVER OVERLAY */}
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          flex
          flex-col
          justify-between
          bg-[#F5EEE4]/0
          opacity-0
          transition-all
          duration-300
          group-hover:bg-[#F5EEE4]/20
          group-hover:opacity-100
        "
      >

        {/* SAVE BUTTON */}
        <div className="flex justify-end p-3.5">

          <button
            type="button"
            aria-label="Save"
            className="
              pointer-events-auto
              flex
              items-center
              gap-1.5
              rounded-full
              border
              border-[#8B674F]/20
              bg-[#FFFDF8]/95
              px-3.5
              py-2
              text-[11px]
              font-medium
              text-[#49382F]
              shadow-[0_3px_12px_rgba(91,61,43,0.10)]
              backdrop-blur-sm
              transition-all
              duration-200
              hover:-translate-y-0.5
              hover:bg-[#FFFDF8]
              hover:shadow-[0_5px_16px_rgba(91,61,43,0.15)]
            "
          >
            <Bookmark
              size={13}
              strokeWidth={1.8}
            />

            Save
          </button>

        </div>


        {/* BOTTOM AREA */}
        <div
          className="
            flex
            items-end
            justify-between
            p-3.5
          "
        >

          {/* PROFILE + USERNAME */}
          <div
            className="
              flex
              items-center
              gap-2
              rounded-full
              border
              border-[#8B674F]/15
              bg-[#FFFDF8]/90
              px-2
              py-1.5
              shadow-sm
              backdrop-blur-sm
            "
          >

            <div
              className="
                flex
                h-6
                w-6
                items-center
                justify-center
                rounded-full
                border
                border-[#8B674F]/25
                bg-[#EADBCB]
                text-[9px]
                text-[#5A4438]
              "
            >
              ✦
            </div>

            <span
              className="
                max-w-[100px]
                truncate
                text-[11px]
                font-medium
                text-[#49382F]
              "
            >
              {author}
            </span>

          </div>


          {/* ACTIONS */}
          <div
            className="
              flex
              items-center
              gap-1
              rounded-full
              border
              border-[#8B674F]/15
              bg-[#FFFDF8]/95
              px-2
              py-1.5
              shadow-sm
              backdrop-blur-sm
            "
          >

            {/* LIKE */}
            <button
              type="button"
              aria-label="Like"
              className="
                pointer-events-auto
                flex
                h-6
                w-6
                items-center
                justify-center
                rounded-full
                text-[#49382F]
                transition-all
                duration-200
                hover:scale-110
                hover:bg-[#F1DDD7]
                hover:text-[#814B4B]
              "
            >
              <Heart
                size={14}
                strokeWidth={1.8}
              />
            </button>


            {/* COMMENT */}
            <button
              type="button"
              aria-label="Comment"
              className="
                pointer-events-auto
                flex
                h-6
                w-6
                items-center
                justify-center
                rounded-full
                text-[#49382F]
                transition-all
                duration-200
                hover:scale-110
                hover:bg-[#E8DED2]
                hover:text-[#3F3028]
              "
            >
              <MessageCircle
                size={14}
                strokeWidth={1.8}
              />
            </button>


            {/* DOWNLOAD */}
            <button
              type="button"
              aria-label="Download"
              className="
                pointer-events-auto
                flex
                h-6
                w-6
                items-center
                justify-center
                rounded-full
                text-[#49382F]
                transition-all
                duration-200
                hover:scale-110
                hover:bg-[#E8DED2]
                hover:text-[#3F3028]
              "
            >
              <Download
                size={14}
                strokeWidth={1.8}
              />
            </button>

          </div>

        </div>

      </div>

    </article>
  );
}