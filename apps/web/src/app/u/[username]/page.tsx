"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Heart, Sparkles } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import ShayariCard from "@/components/ShayariCard";
import {
  apiFetch,
  authorName,
  authorUsername,
  getStoredUser,
  mediaUrl,
  type PostData,
  type PublicUser,
} from "@/lib/api";

interface UserPostsResponse {
  success: boolean;
  count: number;
  data: PostData[];
}

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();

  const username = decodeURIComponent(params?.username || "");

  const [user, setUser] = useState<PublicUser | null>(null);
  const [posts, setPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username) return;

    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const [profile, userPosts] = await Promise.all([
          apiFetch<{ success: boolean; data: PublicUser }>(
            `/users/${encodeURIComponent(username)}`
          ),
          apiFetch<UserPostsResponse>(
            `/users/${encodeURIComponent(username)}/posts`,
            {},
            true
          ),
        ]);

        if (!active) return;

        setUser(profile.data);
        setPosts(userPosts.data ?? []);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : "Could not load this profile"
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [username]);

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

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fdfdfd]">
        <Sidebar />

        <section className="ml-0 flex min-h-screen items-center justify-center px-6 md:ml-[88px]">
          <p className="font-serif text-xl text-[#91867d]">
            Opening this space...
          </p>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#fdfdfd]">
        <Sidebar />

        <section className="ml-0 flex min-h-screen flex-col items-center justify-center gap-5 px-6 md:ml-[88px]">
          <p className="font-serif text-2xl text-[#4b3b32]">
            {error || "This profile could not be found."}
          </p>

          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm text-[#81736a] transition hover:text-[#4b3b32]"
          >
            <ArrowLeft size={15} />
            Go back
          </button>
        </section>
      </main>
    );
  }

  const displayName = user.name || user.username;
  const initial = displayName.charAt(0).toUpperCase();
  const totalLikes = posts.reduce(
    (sum, post) => sum + (post.likes || 0),
    0
  );

  const stored = getStoredUser();
  const isOwnProfile =
    stored?.username?.toLowerCase() === user.username.toLowerCase();

  return (
    <main className="min-h-screen overflow-hidden bg-[#fdfdfd] text-[#292521]">
      <Sidebar />

      <section className="ml-0 min-h-screen px-6 pb-24 pt-8 md:ml-[88px] md:px-12 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <section className="relative mb-24 min-h-[500px] overflow-hidden">
            <div className="pointer-events-none absolute left-0 top-0 select-none whitespace-nowrap font-serif text-[18vw] leading-none text-[#4b3b32]/[0.035]">
              @{user.username}
            </div>

            <div className="relative z-10 flex items-center justify-between pt-8">
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.4em] text-[#91867d]">
                <Sparkles size={13} />
                Poet&apos;s space
              </p>

              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-1.5 text-xs text-[#91867d] transition hover:text-[#4b3b32]"
              >
                <ArrowLeft size={14} />
                Back
              </button>
            </div>

            <div className="relative z-10 flex min-h-[430px] flex-col justify-center lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="mb-4 text-sm text-[#8b8178]">{displayName}</p>

                <h1 className="font-serif text-6xl leading-[0.9] tracking-tight md:text-8xl">
                  @{user.username}
                </h1>

                <p className="mt-8 max-w-md text-base leading-8 text-[#70665f]">
                  {user.bio?.trim() || "This poet has not added a bio yet."}
                </p>

                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => router.push("/profile")}
                    className="mt-8 flex items-center gap-2 border-b border-[#6d5f54] pb-2 text-sm text-[#4b3b32] transition hover:gap-3"
                  >
                    Open your dashboard
                  </button>
                )}
              </div>

              <div className="relative mt-16 flex justify-center lg:mt-0 lg:w-[380px]">
                <div className="absolute h-[280px] w-[280px] rounded-full border border-[#cfc2b7]" />

                <div className="relative z-10 flex h-[210px] w-[210px] items-center justify-center overflow-hidden rounded-full bg-[#d8c8b8] font-serif text-7xl text-[#5a4a3e] shadow-[0_25px_60px_rgba(70,50,35,0.15)]">
                  {user.avatar ? (
                    <img
                      src={mediaUrl(user.avatar)}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>

                <div className="absolute bottom-0 right-0 z-20 rounded-full bg-[#4b3b32] px-5 py-2.5 text-xs capitalize text-[#f5efe7] shadow-lg">
                  {user.moodPreference && user.moodPreference !== "neutral"
                    ? `feeling ${user.moodPreference}`
                    : "mood not set"}
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap gap-10 border-t border-[#d8cec4] pt-7 md:gap-20">
              <div>
                <p className="font-serif text-4xl">{posts.length}</p>

                <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-[#91867d]">
                  Words shared
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 font-serif text-4xl">
                  {totalLikes}
                  <Heart size={20} strokeWidth={1.4} />
                </p>

                <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-[#91867d]">
                  Hearts received
                </p>
              </div>
            </div>
          </section>

          <section className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-[#91867d]">
                A collection of thoughts
              </p>

              <h2 className="font-serif text-5xl">Words by @{user.username}</h2>
            </div>
          </section>

          {posts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d3c8be] px-6 py-14 text-center text-sm text-[#8c8178]">
              This poet has not shared any words yet.
            </div>
          ) : (
            <section className="columns-1 gap-5 sm:columns-2 lg:columns-3">
              {posts.map((post) => (
                <div key={post._id} className="break-inside-avoid">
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
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
