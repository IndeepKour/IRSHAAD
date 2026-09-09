"use client";

import { useEffect, useRef, useState } from "react";
import ShayariCard from "@/components/ShayariCard";

type Post = {
  id: number;
  content: string;
  author: string;
  type: "shayari" | "quote" | "poem";
};

type MoodFeedProps = {
  mood: string;
  initialPosts: Post[];
};

export default function MoodFeed({
  mood,
  initialPosts,
}: MoodFeedProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // Home feed delay
  const [showPosts, setShowPosts] = useState(mood !== "home");

  // Responsive column count
  const [columnCount, setColumnCount] = useState(5);

  const loaderRef = useRef<HTMLDivElement | null>(null);

  // 🔥 Detect Home refresh from Sidebar
  
useEffect(() => {
  if (mood !== "home") {
    setShowPosts(true);
    return;
  }

  setShowPosts(false);

  const timer = setTimeout(() => {
    setShowPosts(true);
  }, 1000);

  return () => clearTimeout(timer);
}, [mood]);
  // 🔥 Listen for URL refresh changes
  useEffect(() => {
    if (mood !== "home") return;

    const handleRouteChange = () => {
      setPosts(initialPosts);
      setPage(1);
      setLoading(false);
      setShowPosts(false);

      setTimeout(() => {
        setShowPosts(true);
      }, 1000);
    };

    window.addEventListener("popstate", handleRouteChange);

    return () => {
      window.removeEventListener("popstate", handleRouteChange);
    };
  }, [mood, initialPosts]);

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

  // Load more posts
  const loadMorePosts = () => {
    if (loading) return;

    setLoading(true);

    setTimeout(() => {
      const newPosts = initialPosts.map((post) => ({
        ...post,
        id: post.id + page * 100,
      }));

      setPosts((prev) => [...prev, ...newPosts]);

      setPage((prev) => prev + 1);

      setLoading(false);
    }, 800);
  };

  // Infinite scroll observer
  useEffect(() => {
    const currentLoader = loaderRef.current;

    if (!currentLoader) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading && showPosts) {
          loadMorePosts();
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
    () => [] as Post[]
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

      {/* Responsive staggered feed */}
      {showPosts && (
        <section
          className="mx-auto grid w-fit gap-4"
          style={{
            gridTemplateColumns: `repeat(${columnCount}, 220px)`,
          }}
        >
          {columns.map((column, columnIndex) => {
            const isShifted =
              shiftedColumns[columnCount]?.includes(columnIndex);

            return (
              <div
                key={columnIndex}
                className={isShifted ? "translate-y-[160px]" : ""}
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
      </div>
    </>
  );
}