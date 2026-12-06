"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

const inputClass =
  "w-full px-4 py-3 bg-white border border-[#E4E0D8] rounded-lg text-[15px] outline-none focus:border-[#0F5C56] focus:ring-2 focus:ring-[#0F5C56]/15 transition-colors";

export default function LoginPage() {
  const router = useRouter();
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      await fetchUser();
      router.push(res.data.role === "organization" ? "/org" : "/dashboard");
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#15181B] flex flex-col">
      <header className="flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-md bg-[#D9900F] text-white flex items-center justify-center font-bold text-[13px]">
            C
          </span>
          <span className="font-bold text-[17px] tracking-tight">CivicSync</span>
        </div>
        <p className="text-[13.5px] text-[#6B675F]">
          Don&apos;t have an account?{" "}
          <a href="/register" className="text-[#0F5C56] font-semibold hover:underline">
            Create one
          </a>
        </p>
      </header>

      <main className="flex-1 flex items-center justify-center px-8">
        <div className="w-full max-w-[420px]">
          <h1 className="text-[38px] font-bold tracking-tight leading-none mb-3 text-center">
            Welcome back.
          </h1>
          <p className="text-[14.5px] text-[#6B675F] leading-relaxed mb-8 text-center">
            Sign in to report issues, track progress, and stay connected with your community.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-[13.5px] font-semibold mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[13.5px] font-semibold mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputClass}
              />
            </div>

            {error && (
              <p className="text-[13.5px] text-[#B3261E]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#0F5C56] text-white rounded-lg text-[15px] font-semibold hover:bg-[#0C4A45] disabled:opacity-60 transition-colors"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}