"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ShayariCard from "@/components/ShayariCard";
import {
  apiFetch,
  authorName,
  authorUsername,
  type Paginated,
  type PostData,
} from "@/lib/api";

const PAGE_SIZE = 20;

type MoodFeedProps = {
  mood: string;
  apiMood: string;
  apiType?: string;
  initialPosts: PostData[];
};

export default function MoodFeed({
  mood,
  apiMood,
  apiType,
  initialPosts,
}: MoodFeedProps) {
  const [posts, setPosts] = useState<PostData[]>(initialPosts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialPosts.length >= PAGE_SIZE);
  const [loading, setLoading] = useState(false);

  // Home feed delay
  const [showPosts, setShowPosts] = useState(mood !== "home");

  // Responsive column count
  const [columnCount, setColumnCount] = useState(5);

  const loaderRef = useRef<HTMLDivElement | null>(null);

  // Keep the local feed in sync with interactions made on a card.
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
    if (mood !== "home") return;

    const timer = setTimeout(() => {
      setShowPosts(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, [mood]);

  // Detect screen size and decide number of columns
  useEffect(() => {
    const updateColumns = () => {
      const width = window.innerWidth;

      if (width >= 1250) {
        setColumnCount(5);
      } else if (width >= 1000) {
        setColumnCount(4);
      } else if (width >= 750) {
        setColumnCount(3);
      } else if (width >= 500) {
        setColumnCount(2);
      } else {
        setColumnCount(1);
      }
    };

    updateColumns();

    window.addEventListener("resize", updateColumns);

    return () => {
      window.removeEventListener("resize", updateColumns);
    };
  }, []);

  // Load the next page of posts from the API
  const loadMorePosts = async () => {
    if (loading || !hasMore) return;

    setLoading(true);

    try {
      const nextPage = page + 1;

      const query = new URLSearchParams({
        page: String(nextPage),
        limit: String(PAGE_SIZE),
      });

      if (apiMood) {
        query.set("mood", apiMood);
      }

      if (apiType) {
        query.set("type", apiType);
      }

      const data = await apiFetch<Paginated<PostData>>(
        `/posts?${query.toString()}`
      );

      setPosts((prev) => [...prev, ...data.data]);
      setPage(nextPage);
      setHasMore(data.page < data.pages);
    } catch (error) {
      console.error("Failed to load more posts:", error);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  // Infinite scroll observer
  const loadMoreRef = useRef(loadMorePosts);

  useEffect(() => {
    loadMoreRef.current = loadMorePosts;
  }, [loadMorePosts]);

  useEffect(() => {
    const currentLoader = loaderRef.current;

    if (!currentLoader) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading && showPosts) {
          loadMoreRef.current();
        }
      },
      {
        rootMargin: "300px",
      }
    );

    observer.observe(currentLoader);

    return () => {
      observer.disconnect();
    };
  }, [loading, showPosts]);

  // Create columns dynamically based on screen size
  const columns = Array.from(
    { length: columnCount },
    () => [] as PostData[]
  );

  posts.forEach((post, index) => {
    columns[index % columnCount].push(post);
  });

  // Decide which columns move downward
  const shiftedColumns: Record<number, number[]> = {
    5: [1, 3], // 2nd and 4th
    4: [1, 3], // 2nd and 4th
    3: [1],    // middle
    2: [1],    // second
    1: [],
  };

  return (
    <>
      {/* Home opening delay */}
      {!showPosts && (
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div
              className="
                h-7
                w-7
                animate-spin
                rounded-full
                border-2
                border-[#8b674f]/30
                border-t-[#8b674f]
              "
            />

            <p className="text-sm text-[#8b674f]/70">
              Finding words for you...
            </p>
          </div>
        </div>
      )}

      {/* Empty feed */}
      {showPosts && posts.length === 0 && (
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[30px] border border-dashed border-[#8b674f]/30 bg-white/30 px-8 py-16 text-center">
          <p className="font-serif text-2xl text-[#4b3a30]">
            No words here yet.
          </p>

          <p className="text-sm leading-7 text-[#8c8178]">
            This space is waiting for its first verse. Share something and it
            will appear here for everyone.
          </p>

          <Link
            href="/create"
            className="mt-2 rounded-full bg-[#4b3b32] px-6 py-2.5 text-sm text-[#f5efe7] transition hover:bg-[#5c493e]"
          >
            Write the first piece
          </Link>
        </div>
      )}

      {/* Responsive staggered feed */}
      {showPosts && posts.length > 0 && (
        <section
          className="mx-auto grid w-fit gap-4"
          style={{
            gridTemplateColumns: `repeat(${columnCount}, 220px)`,
          }}
        >
          {columns.map((column, columnIndex) => {
            const isShifted = shiftedColumns[columnCount]?.includes(columnIndex);

            return (
              <div
                key={columnIndex}
                className={isShifted ? "translate-y-[160px]" : ""}
              >
                {column.map((post) => (
                  <ShayariCard
                    key={post._id}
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
                ))}
              </div>
            );
          })}
        </section>
      )}

      {/* Infinite Scroll Trigger */}
      <div
        ref={loaderRef}
        className="flex min-h-[150px] justify-center py-16"
      >
        {loading && showPosts && (
          <div className="flex flex-col items-center gap-3">
            <div
              className="
                h-7
                w-7
                animate-spin
                rounded-full
                border-2
                border-[#8b674f]/30
                border-t-[#8b674f]
              "
            />

            <p className="text-sm text-[#8b674f]/70">
              More words are finding their way...
            </p>
          </div>
        )}

        {!loading && !hasMore && posts.length > 0 && (
          <p className="text-xs text-[#8b674f]/60">You have reached the end.</p>
        )}
      </div>
    </>
  );
}