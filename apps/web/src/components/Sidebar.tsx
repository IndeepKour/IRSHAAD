"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Home,
  Search,
  Users,
  Plus,
  User,
} from "lucide-react";

export default function Sidebar() {
  const router = useRouter();

  const handleHomeClick = () => {
    router.push(`/mood/home?refresh=${Date.now()}`);
  };

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-[80px] flex-col border-r border-[#3b3029]/10 bg-[#f5efe7]">

      {/* NAVIGATION - TOP */}
      <nav className="flex flex-col items-center gap-3 px-2 pt-8">
       
        {/* ACCOUNT */}
        <Link
          href="/profile"
          className="group flex items-center justify-center rounded-xl p-2 text-[#4b3b32] transition-all duration-200 hover:bg-[#e9dfd3]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dfd1c2]">
            <User size={18} strokeWidth={1.7} />
          </div>
        </Link>
        
        {/* HOME */}
        <button
          onClick={handleHomeClick}
          className="group flex items-center justify-center rounded-xl p-3 text-[#4b3b32] transition-all duration-200 hover:bg-[#e9dfd3]"
        >
          <Home size={20} strokeWidth={1.7} />
        </button>

        {/* SEARCH */}
        <Link
          href="/search"
          className="group flex items-center justify-center rounded-xl p-3 text-[#4b3b32] transition-all duration-200 hover:bg-[#e9dfd3]"
        >
          <Search size={20} strokeWidth={1.7} />
        </Link>

        {/* GROUPS */}
        <Link
          href="/groups"
          className="group flex items-center justify-center rounded-xl p-3 text-[#4b3b32] transition-all duration-200 hover:bg-[#e9dfd3]"
        >
          <Users size={20} strokeWidth={1.7} />
        </Link>

        {/* CREATE */}
        <Link
          href="/create"
          className="group mt-2 flex items-center justify-center rounded-xl p-3 text-[#4b3b32] transition-all duration-200 hover:bg-[#e9dfd3]"
        >
          <Plus size={22} strokeWidth={1.7} />
        </Link>

      </nav>

      {/* BOTTOM */}
      <div className="mt-auto flex flex-col items-center gap-3 px-2 pb-5">

       

        {/* LOGO - BOTTOM */}
        <div className="flex w-[55px] justify-center">
          <img
            src="/images/logo-nav.png"
            alt="Irshaad"
            className="h-auto w-full object-contain"
          />
        </div>

      </div>

    </aside>
  );
}