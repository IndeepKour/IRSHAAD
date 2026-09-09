"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");

    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/v1/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.replace("/profile");
    } catch (error) {
      console.error("Login error:", error);

      setError(
        "Unable to connect to IRSHAAD server. Please make sure the API is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f3eee7] text-[#4b3b32]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* ================= LEFT SIDE — DESKTOP ================= */}

        <section className="relative hidden overflow-hidden bg-[#4b3b32] lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -left-10 top-20 select-none font-serif text-[14rem] leading-none text-[#f5efe7]/[0.04]">
            words
          </div>

          <div className="relative z-10 px-10 pt-10">
            <img
              src="/images/logo-nav.png"
              alt="Irshaad"
              className="w-[120px] brightness-0 invert"
            />
          </div>

          <div className="relative z-10 max-w-xl px-10 pb-20">
            <p className="mb-6 text-[10px] uppercase tracking-[0.4em] text-[#d8cbbf]">
              Welcome back
            </p>

            <h1 className="font-serif text-6xl leading-[0.95] text-[#f5efe7] xl:text-7xl">
              Come back to
              <br />
              <span className="italic text-[#d8cbbf]">
                your words.
              </span>
            </h1>

            <p className="mt-8 max-w-md text-sm leading-7 text-[#c9bdb2]">
              The words you wrote, the feelings you shared,
              and the people who felt them too.
            </p>
          </div>

          <div className="absolute bottom-10 right-10 h-32 w-32 rounded-full border border-[#f5efe7]/10" />
          <div className="absolute bottom-16 right-16 h-20 w-20 rounded-full border border-[#f5efe7]/10" />
        </section>

        {/* ================= RIGHT SIDE ================= */}

        <section className="flex min-h-screen items-center justify-center px-4 py-4 sm:px-8 sm:py-8 lg:px-0 lg:py-0">

          <div
            className="
              w-full max-w-md
              rounded-[28px]
              bg-[#fdfbf8]
              px-5 py-6
              shadow-[0_20px_60px_rgba(70,50,35,0.08)]

              sm:rounded-[36px]
              sm:px-9
              sm:py-10

              lg:max-w-md
              lg:rounded-none
              lg:bg-transparent
              lg:px-0
              lg:py-0
              lg:shadow-none
            "
          >

            {/* ================= MOBILE HEADER ================= */}

            <div className="mb-8 flex items-start justify-between lg:hidden">

              {/* WELCOME — LEFT */}
              <div>
                <p className="mb-3 text-[10px] uppercase tracking-[0.35em] text-[#91867d]">
                  Enter your space
                </p>

                <h2 className="font-serif text-4xl leading-[0.95]">
                  Welcome
                  <br />
                  <span className="italic text-[#81736a]">
                    back.
                  </span>
                </h2>
              </div>

              {/* LOGO — RIGHT */}
              <div className="pt-1">
                <img
                  src="/images/logo-nav.png"
                  alt="Irshaad"
                  className="w-[70px]"
                />
              </div>

            </div>

            {/* ================= DESKTOP HEADING ================= */}

            <div className="mb-7 hidden lg:mb-12 lg:block">
              <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-[#91867d]">
                Enter your space
              </p>

              <h2 className="font-serif text-6xl leading-[0.95]">
                Welcome
                <br />
                <span className="italic text-[#81736a]">
                  back.
                </span>
              </h2>

              <p className="mt-6 text-sm leading-6 text-[#81776f]">
                Sign in to continue your journey through IRSHAAD.
              </p>
            </div>

            {/* ================= MOBILE DESCRIPTION ================= */}

            <p className="mb-7 text-sm leading-6 text-[#81776f] lg:hidden">
              Sign in to continue your journey through IRSHAAD.
            </p>

            {/* ================= FORM ================= */}

            <form
              onSubmit={handleLogin}
              className="space-y-5 lg:space-y-7"
            >

              {/* EMAIL */}

              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="
                    w-full
                    border-b
                    border-[#cfc4ba]
                    bg-transparent
                    px-1
                    py-2.5
                    text-[15px]
                    text-[#4b3b32]
                    outline-none
                    transition
                    placeholder:text-[#a69b92]
                    focus:border-[#4b3b32]
                  "
                />
              </div>

              {/* PASSWORD */}

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                    Password
                  </label>

                  <button
                    type="button"
                    className="text-[10px] text-[#91867d] transition hover:text-[#4b3b32]"
                  >
                    Forgot?
                  </button>
                </div>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="
                    w-full
                    border-b
                    border-[#cfc4ba]
                    bg-transparent
                    px-1
                    py-2.5
                    text-[15px]
                    text-[#4b3b32]
                    outline-none
                    transition
                    placeholder:text-[#a69b92]
                    focus:border-[#4b3b32]
                  "
                />
              </div>

              {/* ERROR */}

              {error && (
                <div className="rounded-2xl bg-[#f4e3de] px-4 py-2.5 text-sm leading-5 text-[#7b4037]">
                  {error}
                </div>
              )}

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="
                  group
                  mt-2
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-full
                  bg-[#4b3b32]
                  px-5
                  py-3.5
                  text-sm
                  text-[#f5efe7]
                  transition
                  duration-300
                  hover:bg-[#5c493e]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                <span>
                  {loading
                    ? "Entering IRSHAAD..."
                    : "Enter IRSHAAD"}
                </span>

                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5efe7]/10 transition group-hover:translate-x-1">
                  <ArrowRight
                    size={16}
                    strokeWidth={1.7}
                  />
                </span>
              </button>
            </form>

            {/* ================= REGISTER ================= */}

            <div className="mt-6 text-center lg:mt-9">
              <p className="text-xs text-[#91867d]">
                New to IRSHAAD?{" "}
                <Link
                  href="/register"
                  className="
                    text-[#4b3b32]
                    underline
                    underline-offset-4
                    transition
                    hover:text-[#81736a]
                  "
                >
                  Begin your story
                </Link>
              </p>
            </div>

            {/* ================= MOBILE FOOTER ================= */}

            <p className="mt-5 text-center text-[9px] uppercase tracking-[0.3em] text-[#aaa097] lg:hidden">
              A place for words that stay
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}