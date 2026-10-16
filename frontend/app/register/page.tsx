"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Role = "citizen" | "organization";

const inputClass =
  "w-full px-4 py-3 bg-white border border-[#E4E0D8] rounded-lg text-[15px] outline-none focus:border-[#0F5C56] focus:ring-2 focus:ring-[#0F5C56]/15 transition-colors";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("citizen");
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState("Government");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const isOrg = role === "organization";
      await api.post("/auth/register", {
        name: isOrg ? orgName : name,
        email,
        password,
        role,
        organization_name: isOrg ? orgName : undefined,
        org_type: isOrg ? orgType : undefined,
      });
      router.push("/login");
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string" ? detail : "Could not create account. Check your details."
      );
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
          Already have an account?{" "}
          <a href="/login" className="text-[#0F5C56] font-semibold hover:underline">
            Sign in
          </a>
        </p>
      </header>

      <main className="flex-1 flex items-center justify-center px-8 py-8">
        <div className="w-full max-w-[420px]">
          <h1 className="text-[34px] font-bold tracking-tight leading-none mb-3 text-center">
            Create your account
          </h1>
          <p className="text-[14.5px] text-[#6B675F] leading-relaxed mb-8 text-center">
            Choose how you'll use CivicSync.
          </p>

          <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-[#E9E5DA] rounded-lg">
            {(["citizen", "organization"] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2.5 rounded-md text-[14px] font-semibold transition-colors ${
                  role === r
                    ? "bg-white text-[#0F5C56] shadow-sm"
                    : "text-[#6B675F] hover:text-[#15181B]"
                }`}
              >
                {r === "citizen" ? "I'm a Citizen" : "I'm an Organization"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === "citizen" ? (
              <div>
                <label htmlFor="name" className="block text-[13.5px] font-semibold mb-1.5">
                  Full name
                </label>
                <input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={inputClass}
                />
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="orgName" className="block text-[13.5px] font-semibold mb-1.5">
                    Organization name
                  </label>
                  <input
                    id="orgName"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. WASA Lahore"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="orgType" className="block text-[13.5px] font-semibold mb-1.5">
                    Organization type
                  </label>
                  <select
                    id="orgType"
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value)}
                    className={inputClass}
                  >
                    <option>Government</option>
                    <option>NGO</option>
                    <option>Private</option>
                    <option>Other</option>
                  </select>
                </div>
              </>
            )}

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
                placeholder="Create a password"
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
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>
      </main>

      <footer className="text-center text-[12px] text-[#A9A69D] py-6">
        © 2026 CivicSync · Report. Track. Resolve.
      </footer>
    </div>
  );
}