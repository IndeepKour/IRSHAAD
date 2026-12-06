"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ShayariCard from "@/components/ShayariCard";
import {
  apiFetch,
  authorName,
  authorUsername,
  type Paginated,
  type PostData,
} from "@/lib/api";

const CARD_COUNT = 7;

type PostType = "shayari" | "quote" | "poem";

type TypeSectionProps = {
  type: PostType;
  label: string;
  eyebrow: string;
  accentClass: string;
};

export default function TypeSection({
  type,
  label,
  eyebrow,
  accentClass,
}: TypeSectionProps) {
  const [posts, setPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const fetched = useRef(false);

  const handleLikeChange = useCallback(
    (postId: string, liked: boolean, likes: number) => {
      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId ? { ...post, likedByMe: liked, likes } : post
        )
      );
    },
    []
  );

  const handleCommentsChange = useCallback(
    (postId: string, commentsCount: number) => {
      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId ? { ...post, commentsCount } : post
        )
      );
    },
    []
  );

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    const load = async () => {
      try {
        const data = await apiFetch<Paginated<PostData>>(
          `/posts?type=${type}&page=1&limit=${CARD_COUNT}`
        );

        setPosts(data.data ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [type]);

  const href = `/type/${type}`;

  return (
    <section className="mb-20">
      <div className="mb-7 flex items-end justify-between">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-[#91867d]">
            {eyebrow}
          </p>

          <h2 className="font-serif text-3xl md:text-4xl">{label}</h2>
        </div>

        <Link
          href={href}
          className="hidden text-xs text-[#968b82] transition hover:text-[#4b3a30] md:block"
        >
          See all {label.toLowerCase()}
        </Link>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div
              key={item}
              className="h-[340px] w-[220px] shrink-0 animate-pulse rounded-[20px] bg-[#ded5cc]"
            />
          ))}
          <div className="h-[340px] w-[220px] shrink-0 animate-pulse rounded-[20px] bg-[#e7ded5]" />
        </div>
      ) : error || posts.length === 0 ? (
        <Link
          href={href}
          className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-[30px] border border-dashed border-[#d3c8be] px-6 py-10 text-center transition hover:bg-[#f6efe8]"
        >
          <span className="font-serif text-xl text-[#4b3a30]">
            Explore {label.toLowerCase()}
          </span>

          <span className="text-sm text-[#8c8178]">
            New {label.toLowerCase()} are on the way. Be the first to read them.
          </span>

          <ArrowUpRight size={20} className="text-[#8c8178]" />
        </Link>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {posts.map((post) => (
            <div key={post._id} className="w-[220px] shrink-0">
              <ShayariCard
                postId={post._id}
                content={post.content}
                author={authorName(post.author)}
                authorUsername={authorUsername(post.author)}
                type={post.type}
                mood={post.mood}
                design={post.design}
                pages={post.pages}
                initialLikes={post.likes}
                initialCommentsCount={post.commentsCount}
                initialLiked={post.likedByMe}
                onLikeChange={handleLikeChange}
                onCommentsChange={handleCommentsChange}
              />
            </div>
          ))}

          {/* EXPLORE MORE CARD */}
          <Link
            href={href}
            className={`flex w-[220px] shrink-0 flex-col items-center justify-center gap-4 rounded-[20px] border border-[#8B674F]/25 ${accentClass} p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(91,61,43,0.16)]`}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#8B674F]/25 bg-[#FFFDF8]/70">
              <ArrowUpRight size={20} className="text-[#4b3a30]" />
            </span>

            <span className="font-serif text-xl leading-snug text-[#453c36]">
              Explore more
              <br />
              {label.toLowerCase()}
            </span>

            <span className="text-[11px] uppercase tracking-[0.2em] text-[#7A6659]/60">
              See everything
            </span>
          </Link>
        </div>
      )}
    </section>
  );
}