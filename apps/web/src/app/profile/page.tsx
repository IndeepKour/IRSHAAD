"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Edit3, Heart, Sparkles, LogOut } from "lucide-react";

interface User {
  _id?: string;
  id?: string;
  name: string;
  username: string;
  email?: string;
  bio?: string;
  avatar?: string | null;
}

const posts = [
  {
    id: 1,
    mood: "Love",
    content: `कुछ रिश्ते नाम के मोहताज नहीं होते,
बस दिल से दिल तक का सफ़र होते हैं।`,
    likes: 124,
    color: "bg-[#e8d8d0]",
  },
  {
    id: 2,
    mood: "Sad",
    content: `कभी-कभी ख़ामोशी भी
बहुत कुछ कह जाती है,
बस सुनने वाला चाहिए।`,
    likes: 89,
    color: "bg-[#d8d2cf]",
  },
  {
    id: 3,
    mood: "Life",
    content: `ज़िंदगी को समझना नहीं,
महसूस करना सीखो।`,
    likes: 56,
    color: "bg-[#e5dcc9]",
  },
];

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    // --------------------------------
    // USER NOT LOGGED IN
    // --------------------------------
    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    // --------------------------------
    // READ STORED USER
    // --------------------------------
    try {
      const parsedUser = JSON.parse(storedUser);

      if (!parsedUser || !parsedUser.username) {
        throw new Error("Invalid user data");
      }

      setUser(parsedUser);
      setCheckingAuth(false);
    } catch (error) {
      console.error("Failed to read user data:", error);

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      router.replace("/login");
    }
  }, [router]);

  // --------------------------------
  // LOGOUT
  // --------------------------------
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    router.replace("/login");
  };

  // --------------------------------
  // AUTH CHECKING
  // --------------------------------
  if (checkingAuth || !user) {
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
                    : "Writing the things that never found a voice, collecting moments that refused to disappear."}
                </p>

                {/* EDIT BUTTON */}
                <button
                  type="button"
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
                      src={user.avatar}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initial
                  )}

                </div>

                {/* FLOATING TAG */}
                <div className="absolute bottom-0 right-0 z-20 rounded-full bg-[#4b3b32] px-5 py-2.5 text-xs text-[#f5efe7] shadow-lg">
                  still writing...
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
                  0
                </p>

                <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-[#91867d]">
                  Words shared
                </p>
              </div>

              {/* HEARTS RECEIVED */}
              <div>
                <p className="flex items-center gap-2 font-serif text-4xl">
                  0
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
          <section className="columns-1 gap-5 sm:columns-2 lg:columns-3">

            {posts.map((post, index) => (
              <article
                key={post.id}
                className={`${post.color} group mb-5 break-inside-avoid rounded-[32px] p-7 transition duration-500 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(60,45,35,0.12)] ${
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

                  {/* LIKES */}
                  <span className="text-xs text-[#766a61]">
                    {post.likes} ♡
                  </span>

                </div>

                {/* SHAYARI */}
                <p className="mt-10 whitespace-pre-line font-serif text-2xl leading-[1.55] text-[#403832]">
                  {post.content}
                </p>

              </article>
            ))}

          </section>

        </div>
      </section>
    </main>
  );
}