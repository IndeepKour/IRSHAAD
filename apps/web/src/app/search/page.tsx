"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowUpRight } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TypeSection from "@/components/TypeSection";
import { apiFetch } from "@/lib/api";

interface Artist {
    userId: string;
    name?: string;
    username?: string;
    avatar?: string | null;
    totalLikes: number;
}

interface UserSuggestion {
    _id: string;
    username: string;
    avatar?: string | null;
}

const moods = [
    {
        name: "Sad",
        slug: "dard",
        emoji: "🥀",
        className: "bg-[#d8c9c4]",
    },
    {
        name: "Happy",
        slug: "khushi",
        emoji: "☀️",
        className: "bg-[#e8d7a8]",
    },
    {
        name: "Love",
        slug: "ishq",
        emoji: "♡",
        className: "bg-[#dfb8b4]",
    },
    {
        name: "Lonely",
        slug: "khamoshi",
        emoji: "☾",
        className: "bg-[#bfc6d1]",
    },
    {
        name: "Motivational",
        slug: "umeed",
        emoji: "✦",
        className: "bg-[#c8d0b8]",
    },
    {
        name: "Friendship",
        slug: "dosti",
        emoji: "∞",
        className: "bg-[#d6c3a8]",
    },
    {
        name: "Life",
        slug: "sukoon",
        emoji: "⌁",
        className: "bg-[#c7b9ac]",
    },
    {
        name: "Other",
        slug: "yaadein",
        emoji: "✧",
        className: "bg-[#d0c7bd]",
    },
];

const artistCardColors = [
    "bg-[#E8DBC4]",
    "bg-[#D6C3A8]",
    "bg-[#C8D0B8]",
    "bg-[#BFC6D1]",
    "bg-[#C7B9AC]",
];

export default function SearchPage() {
    const router = useRouter();

    const [search, setSearch] = useState("");
    const [artists, setArtists] = useState<Artist[]>([]);
    const [suggestions, setSuggestions] = useState<UserSuggestion[]>([]);

    const [loadingArtists, setLoadingArtists] = useState(true);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);

    // --------------------------------
    // TOP ARTISTS
    // --------------------------------
    useEffect(() => {
        const fetchTopArtists = async () => {
            try {
                const data = await apiFetch<{
                    success: boolean;
                    artists: Artist[];
                }>("/users/top-artists");

                if (data.success) {
                    setArtists(data.artists);
                }
            } catch (error) {
                console.error("Failed to fetch top artists:", error);
            } finally {
                setLoadingArtists(false);
            }
        };

        fetchTopArtists();
    }, []);

    // --------------------------------
    // LIVE USER SEARCH
    // --------------------------------
    useEffect(() => {
        const searchUsers = async () => {
            const query = search.trim();

            // Don't show suggestions when search is empty
            if (!query) {
                setSuggestions([]);
                setLoadingSuggestions(false);
                return;
            }

            try {
                setLoadingSuggestions(true);

                const data = await apiFetch<{
                    success: boolean;
                    users: UserSuggestion[];
                }>(
                    `/users/search?q=${encodeURIComponent(query)}`
                );

                if (data.success) {
                    setSuggestions(data.users);
                } else {
                    setSuggestions([]);
                }
            } catch (error) {
                console.error("Failed to search users:", error);
                setSuggestions([]);
            } finally {
                setLoadingSuggestions(false);
            }
        };

        // Small delay so API isn't called for every
        // single millisecond while typing
        const timer = setTimeout(() => {
            searchUsers();
        }, 200);

        return () => clearTimeout(timer);
    }, [search]);

    // --------------------------------
    // CLEAR SEARCH
    // --------------------------------
    const clearSearch = () => {
        setSearch("");
        setSuggestions([]);
    };

    return (
        <main className="min-h-screen text-[#292521]">
            {/* SIDEBAR */}
            <Sidebar />

            {/* MAIN CONTENT */}
            <section className="ml-0 min-h-screen px-6 pb-20 pt-10 md:ml-[88px] md:px-12 lg:ml-[88px] lg:px-16 ml-18 ">
                <div className="mx-auto max-w-6xl">

                    {/* HERO */}
                   <div className="flex w-full items-start justify-between">
                     <div className="mb-14 max-w-3xl">
                        

                        <div className="flex  w-full items-start justify-between">
                            <h1 className="font-serif text-5xl leading-[0.95] tracking-tight md:text-7xl">
                                What are you
                                <br />
                                <span className="italic text-[#81736a]">
                                    looking for?
                                </span>

                            </h1>
                           

                        </div>
                        <p className="mt-6 max-w-xl text-sm leading-7 text-[#766d66] md:text-base">
                            Find words that feel like you. Discover people, moods and
                            shayari that speak your language.
                        </p>
                    </div>
                     {/* LOGO */}
                            <div className="flex w-[100px] justify-center px-2 pt-5 max-[700px]:hidden">
                                <img
                                    src="/images/logo-nav.png"
                                    alt="Irshaad"
                                    className="h-auto w-full object-contain"
                                />
                            </div>
                   </div>

                    {/* SEARCH BOX */}
                    <div className="relative mb-20 max-w-4xl">

                        <div className="flex items-center rounded-full border border-[#d7cec4] bg-[#ebe3da] px-6 py-4 shadow-[0_10px_35px_rgba(70,55,45,0.06)] transition-all focus-within:border-[#a99b90] focus-within:bg-[#eee7df]">

                            <Search
                                size={21}
                                strokeWidth={1.7}
                                className="mr-4 shrink-0 text-[#756a62]"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search people..."
                                className="w-full bg-transparent text-[15px] text-[#302a26] outline-none placeholder:text-[#938981]"
                            />

                            {search && (
                                <button
                                    onClick={clearSearch}
                                    className="ml-3 rounded-full p-1 text-[#756a62] transition hover:bg-[#dcd2c8]"
                                >
                                    <X size={18} />
                                </button>
                            )}
                        </div>

                        {/* --------------------------------
                LIVE SEARCH SUGGESTIONS
               -------------------------------- */}
                        {search.trim() && (
                            <div className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden rounded-[24px] border border-[#d8cec4] bg-[#f5eee7] shadow-[0_15px_45px_rgba(60,45,35,0.12)]">

                                {loadingSuggestions ? (
                                    <div className="px-6 py-5 text-sm text-[#8d8178]">
                                        Searching...
                                    </div>
                                ) : suggestions.length > 0 ? (
                                    <div className="py-2">

                                        {suggestions.map((user) => (
                                            <button
                                                key={user._id}
                                                onClick={() =>
                                                    router.push(
                                                        `/u/${encodeURIComponent(
                                                            user.username
                                                        )}`
                                                    )
                                                }
                                                className="flex w-full items-center gap-4 px-5 py-3 text-left transition hover:bg-[#e9e0d7]"
                                            >

                                                {/* AVATAR */}
                                                {user.avatar ? (
                                                    <img
                                                        src={user.avatar}
                                                        alt={user.username}
                                                        className="h-11 w-11 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d8cec4] font-serif text-lg text-[#5d5148]">
                                                        {user.username
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                )}

                                                {/* USERNAME */}
                                                <div>
                                                    <p className="text-sm font-medium text-[#403832]">
                                                        @{user.username}
                                                    </p>

                                                    <p className="text-[11px] text-[#958980]">
                                                        View profile
                                                    </p>
                                                </div>

                                            </button>
                                        ))}

                                    </div>
                                ) : (
                                    <div className="px-6 py-5 text-sm text-[#8d8178]">
                                        No users found
                                    </div>
                                )}

                            </div>
                        )}
                    </div>

                    {/* TOP ARTISTS */}
                    <section className="mb-20">

                        <div className="mb-8 flex items-end justify-between">

                            <div>
                                <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-[#91867d]">
                                    Community
                                </p>

                                <h2 className="font-serif text-3xl md:text-4xl">
                                Irshaad&apos;s most
                                    <span className="italic text-[#81736a]">
                                        {" "}loved voices
                                    </span>
                                </h2>
                            </div>

                            <span className="hidden text-xs text-[#968b82] md:block">
                                Most liked of all time
                            </span>

                        </div>

                        {loadingArtists ? (
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">

                                {[1, 2, 3, 4, 5].map((item) => (
                                    <div
                                        key={item}
                                        className="flex flex-col items-center rounded-[24px] bg-[#f0eae2] px-4 py-6"
                                    >
                                        <div className="h-[96px] w-[96px] animate-pulse rounded-full bg-[#ded5cc]" />

                                        <div className="mt-4 h-3 w-20 animate-pulse rounded-full bg-[#ded5cc]" />

                                        <div className="mt-2 h-2 w-12 animate-pulse rounded-full bg-[#ded5cc]" />
                                    </div>
                                ))}

                            </div>
                        ) : artists.length === 0 ? (

                            <div className="rounded-3xl border border-dashed border-[#d3c8be] px-6 py-10 text-center text-sm text-[#8c8178]">
                                No artists yet. Once people start getting likes,
                                they&apos;ll appear here.
                            </div>

                        ) : (

                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">

                                {artists.map((artist, index) => {

                                    const username = artist.username || "";
                                    const displayName =
                                        username || artist.name || "Unknown";

                                    return (
                                        <button
                                            key={artist.userId}
                                            type="button"
                                            onClick={() => {
                                                if (username) {
                                                    router.push(
                                                        `/u/${encodeURIComponent(
                                                            username
                                                        )}`
                                                    );
                                                }
                                            }}
                                            disabled={!username}
                                            className={`group flex flex-col items-center rounded-[24px] border border-[#d8cec4] px-4 py-7 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#a99b90] hover:shadow-[0_15px_35px_rgba(60,45,35,0.12)] disabled:cursor-default disabled:hover:translate-y-0 disabled:hover:shadow-none ${artistCardColors[index % artistCardColors.length]}`}
                                        >

                                            {/* ARTIST CIRCLE */}
                                            <div className="relative">

                                                <div className="flex h-[96px] w-[96px] items-center justify-center overflow-hidden rounded-full border-2 border-[#d8cec4] bg-[#ddd2c7] font-serif text-3xl text-[#5d5148] transition duration-300 group-hover:-translate-y-0.5 group-hover:border-[#a99b90] group-hover:shadow-lg">

                                                    {artist.avatar ? (
                                                        <img
                                                            src={artist.avatar}
                                                            alt={displayName}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        displayName
                                                            .charAt(0)
                                                            .toUpperCase()
                                                    )}

                                                </div>

                                                {/* RANK */}
                                                <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#4d443e] text-[11px] font-medium text-white">
                                                    {index + 1}
                                                </span>

                                            </div>

                                            {/* USERNAME */}
                                            <p className="mt-4 max-w-full truncate text-sm font-medium text-[#403832]">
                                                @{displayName}
                                            </p>

                                            {/* TOTAL LIKES */}
                                            <p className="mt-1 text-[11px] text-[#8a7d74]">
                                                {artist.totalLikes}{" "}
                                                {artist.totalLikes === 1
                                                    ? "like"
                                                    : "likes"}
                                            </p>

                                        </button>
                                    );
                                })}

                            </div>
                        )}

                    </section>

                    {/* MOODS */}
                    <section className="mb-20">

                        <div className="mb-8">

                            <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-[#91867d]">
                                Browse by feeling
                            </p>

                            <h2 className="font-serif text-3xl md:text-4xl">
                                Find your mood
                            </h2>

                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">

                            {moods.map((mood) => (
                                <button
                                    key={mood.name}
                                    type="button"
                                    onClick={() => router.push(`/mood/${mood.slug}`)}
                                    className={`group relative flex min-h-[145px] flex-col justify-between overflow-hidden rounded-[30px] p-6 text-left transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(60,45,35,0.12)] ${mood.className}`}
                                >

                                    <span className="text-3xl opacity-70">
                                        {mood.emoji}
                                    </span>

                                    <div className="flex items-end justify-between">

                                        <span className="font-serif text-xl text-[#453c36]">
                                            {mood.name}
                                        </span>

                                        <ArrowUpRight
                                            size={18}
                                            className="opacity-0 transition group-hover:opacity-70"
                                        />

                                    </div>

                                </button>
                            ))}

                        </div>

                    </section>

                    {/* WRITING BY TYPE */}
                    <TypeSection
                      type="shayari"
                      label="Shayari"
                      eyebrow="Two-liners"
                      accentClass="bg-[#ece2d4]"
                    />

                    <TypeSection
                      type="poem"
                      label="Poems"
                      eyebrow="Longer pieces"
                      accentClass="bg-[#e4e2d8]"
                    />

                    <TypeSection
                      type="quote"
                      label="Quotes"
                      eyebrow="Short & sharp"
                      accentClass="bg-[#deddd9]"
                    />

                </div>
            </section>
        </main>
    );
}