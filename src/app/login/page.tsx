"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Instagram } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!login || !password) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials");
      }

      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c1014] text-white flex select-none font-sans">
      {/* Left Column: Branding Headline & Story Cards Graphic */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 lg:p-16 border-r border-[#22262b] bg-[#0c1014]">
        {/* Top Left Camera Logo */}
        <div>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center shadow-2xl">
            <Instagram className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Center Headline Text */}
        <div className="my-auto max-w-lg space-y-6">
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.2]">
            See everyday moments from your{" "}
            <span className="bg-gradient-to-r from-[#e6683c] via-[#dc2743] to-[#bc1888] bg-clip-text text-transparent">
              close friends.
            </span>
          </h1>

          {/* Story Cards Graphic Collage */}
          <div className="relative pt-6 h-72 flex items-center justify-center">
            {/* Left Card */}
            <div className="absolute left-10 bottom-6 w-44 h-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-black -rotate-12 transform hover:rotate-0 transition duration-300">
              <img
                src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80"
                alt="Story 1"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Right Card */}
            <div className="absolute right-10 bottom-8 w-44 h-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-black rotate-12 transform hover:rotate-0 transition duration-300">
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
                alt="Story 2"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Center Front Card */}
            <div className="relative z-10 w-48 h-64 rounded-2xl overflow-hidden shadow-2xl border-2 border-black transform hover:scale-105 transition duration-300">
              <img
                src="https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=600&q=80"
                alt="Story main"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Empty Bottom Spacer */}
        <div />
      </div>

      {/* Right Column: Exact Form Panel Matching Screenshot */}
      <div className="w-full lg:w-1/2 bg-[#181c20] flex flex-col justify-between p-8 lg:p-16 items-center">
        <div className="w-full max-w-[360px] my-auto space-y-6">
          {/* Title */}
          <h2 className="text-xl font-bold text-white tracking-tight">
            Log in to Instagram
          </h2>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Input 1 */}
            <div>
              <input
                type="text"
                placeholder="Mobile number, username or email address"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="w-full bg-[#222529] border border-[#363a3f] rounded-2xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-zinc-400 placeholder:text-zinc-400 font-normal transition"
                required
              />
            </div>

            {/* Input 2 */}
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#222529] border border-[#363a3f] rounded-2xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-zinc-400 placeholder:text-zinc-400 font-normal transition"
                required
              />
            </div>

            {/* Log in Pill Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-full text-sm font-semibold transition ${
                login.trim() && password.trim()
                  ? "bg-[#0095f6] hover:bg-[#1877f2] text-white shadow-md"
                  : "bg-[#00376b] text-zinc-400 cursor-not-allowed"
              }`}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          {/* Forgotten Password */}
          <div className="text-center pt-1">
            <a href="#" className="text-sm font-semibold text-white hover:underline">
              Forgotten password?
            </a>
          </div>

          {/* Social & Registration Pill Action Buttons */}
          <div className="space-y-3 pt-6">
            {/* Log in with Facebook */}
            <button
              type="button"
              className="w-full py-3 border border-[#363a3f] hover:border-zinc-500 rounded-full text-sm font-semibold text-white transition flex items-center justify-center gap-2 bg-[#222529]/40"
            >
              <svg className="w-5 h-5 fill-[#1877f2]" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Log in with Facebook
            </button>

            {/* Create new account */}
            <Link
              href="/register"
              className="w-full py-3 border border-[#363a3f] hover:border-zinc-500 rounded-full text-sm font-semibold text-[#0095f6] hover:text-white transition block text-center bg-[#222529]/40"
            >
              Create new account
            </Link>
          </div>
        </div>

        {/* Bottom Meta Logo */}
        <div className="flex items-center justify-center gap-1.5 text-zinc-500 text-xs font-medium pt-8">
          <svg className="w-4 h-4 fill-zinc-500" viewBox="0 0 24 24">
            <path d="M16.481 4.5c-2.316 0-4.321 1.294-5.481 3.235C9.839 5.794 7.834 4.5 5.519 4.5 2.471 4.5 0 6.971 0 10.019c0 4.673 7.822 10.231 10.428 11.968a.994.994 0 001.144 0C14.178 20.25 22 14.692 22 10.019 22 6.971 19.529 4.5 16.481 4.5z" />
          </svg>
          <span className="tracking-wider">Meta</span>
        </div>
      </div>
    </div>
  );
}
