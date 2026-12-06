"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import EditProfileModal from "@/components/EditProfileModal";
import {
  Edit3,
  Heart,
  Sparkles,
  LogOut,
  Trash2,
} from "lucide-react";
import {
  apiFetch,
  clearSession,
  getToken,
  getStoredUser,
  mediaUrl,
  type PostData,
  type PublicUser,
} from "@/lib/api";

interface ProfileData {
  _id?: string;
  name: string;
  username: string;
  email?: string;
  bio?: string;
  avatar?: string | null;
  moodPreference?: string;
}

interface UserPostsResponse {
  success: boolean;
  count: number;
  data: PostData[];
}

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<ProfileData | null>(() => {
  const stored = getStoredUser();
  if (!stored || !stored.username) return null;
  return { ...stored };
});
  const [posts, setPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    const token = getToken();
    const storedUser = getStoredUser();

    // --------------------------------
    // USER NOT LOGGED IN
    // --------------------------------
    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    if (!storedUser.username) {
      clearSession();
      router.replace("/login");
      return;
    }

    // --------------------------------
    // FETCH FRESH PROFILE FROM API
    // --------------------------------
    const loadProfile = async () => {
      try {
        setLoading(true);

        const [meResponse, postsResponse] = await Promise.all([
          apiFetch<{ success: boolean; data: ProfileData }>(
            "/users/me",
            {},
            true
          ),
          apiFetch<UserPostsResponse>(
            `/users/${encodeURIComponent(storedUser.username)}/posts`
          ),
        ]);

        setUser(meResponse.data);
        setPosts(postsResponse.data);
        localStorage.setItem("user", JSON.stringify(meResponse.data));

        setError("");
      } catch (err) {
        console.error("Failed to load profile:", err);

        if (err instanceof Error && (err as { status?: number }).status === 401) {
          clearSession();
          router.replace("/login");
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your profile. Please make sure the API is running."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  // --------------------------------
  // LOGOUT
  // --------------------------------
  const handleLogout = useCallback(() => {
    clearSession();
    router.replace("/login");
  }, [router]);

  const handleProfileSaved = useCallback((updated: PublicUser) => {
    setUser((previous) => ({ ...previous, ...updated }));
    localStorage.setItem("user", JSON.stringify(updated));
    setEditing(false);
  }, []);

  const handleDeletePost = useCallback(async (postId: string) => {
    if (!getToken()) return;

    if (!window.confirm("Delete this piece? This cannot be undone.")) return;

    try {
      setDeletingId(postId);
      setError("");

      await apiFetch(`/posts/${postId}`, { method: "DELETE" }, true);

      setPosts((previous) =>
        previous.filter((post) => post._id !== postId)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete this piece"
      );
    } finally {
      setDeletingId("");
    }
  }, []);

  // --------------------------------
  // AUTH CHECKING
  // --------------------------------
  if (loading || !user) {
    return (
      <main className="min-h-screen bg-[#fdfdfd]">
        <Sidebar />

        <section className="ml-0 flex min-h-screen items-center justify-center px-6 md:ml-[88px]">
          <p className="font-serif text-xl text-[#91867d]">
            Opening your space...
          </p>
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

  return (
    <main className="min-h-screen overflow-hidden bg-[#fdfdfd] text-[#292521]">
      <Sidebar />

      <section className="ml-0 min-h-screen px-6 pb-24 pt-8 md:ml-[88px] md:px-12 lg:px-16">
        <div className="mx-auto max-w-6xl">

          {/* =========================================
              PROFILE HERO
          ========================================= */}
          <section className="relative mb-24 min-h-[500px] overflow-hidden">

            {/* HUGE BACKGROUND USERNAME */}
            <div className="pointer-events-none absolute left-0 top-0 select-none whitespace-nowrap font-serif text-[18vw] leading-none text-[#4b3b32]/[0.035]">
              @{user.username}
            </div>

            {/* SMALL LABEL */}
            <div className="relative z-10 pt-8">
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.4em] text-[#91867d]">
                <Sparkles size={13} />
                Personal archive
              </p>
            </div>

            {/* MAIN PROFILE CONTENT */}
            <div className="relative z-10 flex min-h-[430px] flex-col justify-center lg:flex-row lg:items-center lg:justify-between">

              {/* =========================================
                  LEFT SIDE
              ========================================= */}
              <div className="max-w-xl">

                <p className="mb-4 text-sm text-[#8b8178]">
                  Welcome back,
                </p>

                <h1 className="font-serif text-6xl leading-[0.9] tracking-tight md:text-8xl">
                  @{user.username}
                </h1>

                <p className="mt-8 max-w-md text-base leading-8 text-[#70665f]">
                  {user.bio?.trim()
                    ? user.bio
                    : "No bio yet. Tap edit to add a few words about yourself."}
                </p>

                {error && (
                  <p className="mt-6 rounded-2xl bg-[#f4e3de] px-4 py-2.5 text-sm leading-5 text-[#7b4037]">
                    {error}
                  </p>
                )}

                {/* EDIT BUTTON */}
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="mt-8 flex items-center gap-2 border-b border-[#6d5f54] pb-2 text-sm text-[#4b3b32] transition hover:gap-3"
                >
                  <Edit3 size={15} />
                  Edit your space
                </button>

                {/* LOGOUT BUTTON */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-5 flex items-center gap-2 text-sm text-[#91867d] transition hover:text-[#7b4037]"
                >
                  <LogOut
                    size={15}
                    strokeWidth={1.7}
                  />
                  Logout
                </button>

              </div>

              {/* =========================================
                  AVATAR SIDE
              ========================================= */}
              <div className="relative mt-16 flex justify-center lg:mt-0 lg:w-[380px]">

                {/* DECORATIVE CIRCLE */}
                <div className="absolute h-[280px] w-[280px] rounded-full border border-[#cfc2b7]" />

                {/* AVATAR */}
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

                {/* FLOATING TAG */}
                <div className="absolute bottom-0 right-0 z-20 rounded-full bg-[#4b3b32] px-5 py-2.5 text-xs capitalize text-[#f5efe7] shadow-lg">
                  {user.moodPreference && user.moodPreference !== "neutral"
                    ? `feeling ${user.moodPreference}`
                    : "mood not set"}
                </div>

              </div>

            </div>

            {/* =========================================
                STATS
            ========================================= */}
            <div className="relative z-10 flex flex-wrap gap-10 border-t border-[#d8cec4] pt-7 md:gap-20">

              {/* WORDS SHARED */}
              <div>
                <p className="font-serif text-4xl">
                  {posts.length}
                </p>

                <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-[#91867d]">
                  Words shared
                </p>
              </div>

              {/* HEARTS RECEIVED */}
              <div>
                <p className="flex items-center gap-2 font-serif text-4xl">
                  {totalLikes}
                  <Heart
                    size={20}
                    strokeWidth={1.4}
                  />
                </p>

                <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-[#91867d]">
                  Hearts received
                </p>
              </div>

            </div>

          </section>

          {/* =========================================
              POSTS HEADER
          ========================================= */}
          <section className="mb-10 flex items-end justify-between">

            <div>
              <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-[#91867d]">
                A collection of thoughts
              </p>

              <h2 className="font-serif text-5xl">
                My words.
              </h2>
            </div>

            <p className="hidden max-w-[200px] text-right text-xs leading-5 text-[#91867d] md:block">
              Every post is a small piece of the person behind these words.
            </p>

          </section>

          {/* =========================================
              POSTS
          ========================================= */}
          {posts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d3c8be] px-6 py-14 text-center text-sm text-[#8c8178]">
              No words yet. When you create a piece, it will appear here.
            </div>
          ) : (
            <section className="columns-1 gap-5 sm:columns-2 lg:columns-3">

              {posts.map((post, index) => (
                <article
                  key={post._id}
                  className={`group mb-5 break-inside-avoid rounded-[32px] bg-[#e5dcc9] p-7 transition duration-500 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(60,45,35,0.12)] ${
                    index % 2 === 0
                      ? "min-h-[260px]"
                      : "min-h-[210px]"
                  }`}
                >
                  {/* CARD TOP */}
                  <div className="flex items-center justify-between">

                    {/* MOOD */}
                    <span className="rounded-full bg-white/30 px-3 py-1 text-[9px] uppercase tracking-[0.2em] text-[#6f6259]">
                      {post.mood}
                    </span>

                    {/* LIKES + DELETE */}
                    <span className="flex items-center gap-2 text-xs text-[#766a61]">
                      {post.likes} ♡

                      <button
                        type="button"
                        onClick={() => handleDeletePost(post._id)}
                        disabled={deletingId === post._id}
                        aria-label="Delete this piece"
                        className="rounded-full p-1 text-[#91867d] opacity-70 transition hover:bg-white/40 hover:text-[#a04b3d] disabled:opacity-40"
                      >
                        <Trash2 size={13} />
                      </button>
                    </span>

                  </div>

                  {/* SHAYARI */}
                  <p className="mt-10 whitespace-pre-line font-serif text-2xl leading-[1.55] text-[#403832]">
                    {post.content}
                  </p>

                </article>
              ))}

            </section>
          )}

        </div>
      </section>

      <EditProfileModal
        open={editing}
        user={user}
        onClose={() => setEditing(false)}
        onSaved={handleProfileSaved}
      />
    </main>
  );
}