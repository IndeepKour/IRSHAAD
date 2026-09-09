"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    username: "",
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

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/auth/signup",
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
        setError(data.message || "Something went wrong");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.push("/profile");
    } catch (error) {
      console.error(error);
      setError("Unable to connect to IRSHAAD server");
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
            begin
          </div>

          <div className="relative z-10 px-10 pt-10">
            <img
              src="/images/logo-nav.png"
              alt="Irshaad"
              className="w-[70px] brightness-0 invert"
            />
          </div>

          <div className="relative z-10 max-w-xl px-10 pb-20">

            <p className="mb-6 text-[10px] uppercase tracking-[0.4em] text-[#d8cbbf]">
              Begin your story
            </p>

            <h1 className="font-serif text-6xl leading-[0.95] text-[#f5efe7] xl:text-7xl">
              Give your
              <br />
              <span className="italic text-[#d8cbbf]">
                words a home.
              </span>
            </h1>

            <p className="mt-8 max-w-md text-sm leading-7 text-[#c9bdb2]">
              Create your space on IRSHAAD and let your
              thoughts find the people who understand them.
            </p>

          </div>

          <div className="absolute bottom-10 right-10 h-32 w-32 rounded-full border border-[#f5efe7]/10" />
          <div className="absolute bottom-16 right-16 h-20 w-20 rounded-full border border-[#f5efe7]/10" />

        </section>


        {/* ================= RIGHT SIDE ================= */}

        <section className="flex min-h-screen items-center justify-center px-4 py-4 sm:px-8 sm:py-8 lg:px-6 lg:py-12">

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

            <div className="mb-10 flex items-start justify-between lg:hidden">

              {/* LEFT — TEXT */}

              <div>
                <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-[#91867d]">
                  Create your space
                </p>

                <h2 className="font-serif text-5xl leading-[0.95]">
                  Begin
                  <br />
                  <span className="italic text-[#81736a]">
                    your story.
                  </span>
                </h2>
              </div>


              {/* RIGHT — LOGO */}

              <div className="pt-1">
                <img
                  src="/images/logo-nav.png"
                  alt="Irshaad"
                  className="w-[105px]"
                />
              </div>

            </div>


            {/* ================= DESKTOP HEADING ================= */}

            <div className="mb-10 hidden lg:block">

              <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-[#91867d]">
                Create your space
              </p>

              <h2 className="font-serif text-5xl leading-[0.95] md:text-6xl">
                Begin
                <br />
                <span className="italic text-[#81736a]">
                  your story.
                </span>
              </h2>

              <p className="mt-6 text-sm leading-6 text-[#81776f]">
                A little space for all the words you
                haven't said yet.
              </p>

            </div>


            {/* ================= MOBILE DESCRIPTION ================= */}

            <p className="mb-10 text-sm leading-6 text-[#81736a] lg:hidden">
              A little space for all the words you
              haven't said yet.
            </p>


            {/* ================= FORM ================= */}

            <form
              onSubmit={handleSignup}
              className="space-y-6"
            >

              {/* NAME */}

              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                  Your name
                </label>

                <input
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="What should we call you?"
                  required
                  className="w-full border-b border-[#cfc4ba] bg-transparent px-1 py-3 text-[15px] text-[#4b3b32] outline-none transition placeholder:text-[#a69b92] focus:border-[#4b3b32]"
                />
              </div>


              {/* USERNAME */}

              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                  Username
                </label>

                <input
                  name="username"
                  type="text"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="@yourname"
                  required
                  className="w-full border-b border-[#cfc4ba] bg-transparent px-1 py-3 text-[15px] text-[#4b3b32] outline-none transition placeholder:text-[#a69b92] focus:border-[#4b3b32]"
                />
              </div>


              {/* EMAIL */}

              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                  Email
                </label>

                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  className="w-full border-b border-[#cfc4ba] bg-transparent px-1 py-3 text-[15px] text-[#4b3b32] outline-none transition placeholder:text-[#a69b92] focus:border-[#4b3b32]"
                />
              </div>


              {/* PASSWORD */}

              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                  Password
                </label>

                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  minLength={6}
                  className="w-full border-b border-[#cfc4ba] bg-transparent px-1 py-3 text-[15px] text-[#4b3b32] outline-none transition placeholder:text-[#a69b92] focus:border-[#4b3b32]"
                />
              </div>


              {/* ERROR */}

              {error && (
                <p className="rounded-xl bg-[#ead8d2] px-4 py-3 text-xs text-[#7b4037]">
                  {error}
                </p>
              )}


              {/* BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="group mt-4 flex w-full items-center justify-between rounded-full bg-[#4b3b32] px-6 py-4 text-sm text-[#f5efe7] transition duration-300 hover:bg-[#5c493e] disabled:cursor-not-allowed disabled:opacity-60"
              >

                <span>
                  {loading
                    ? "Creating your space..."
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


            {/* ================= LOGIN ================= */}

            <div className="mt-10 text-center">

              <p className="text-xs text-[#91867d]">
                Already have a space?{" "}

                <Link
                  href="/login"
                  className="text-[#4b3b32] underline underline-offset-4 transition hover:text-[#81736a]"
                >
                  Return to IRSHAAD
                </Link>

              </p>

            </div>

          </div>

        </section>

      </div>
    </main>
  );
}