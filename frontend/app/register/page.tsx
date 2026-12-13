"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import AuthShell from "@/components/AuthShell";
import { errorBox, inputClass, labelClass, primaryButton } from "@/lib/ui";

type Role = "citizen" | "organization";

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
    <AuthShell prompt="Already have an account?" linkLabel="Sign in" linkHref="/login">
      <h1 className="text-[34px] font-extrabold tracking-tight leading-tight">
        Create your account
      </h1>
      <p className="text-[16px] text-slate leading-relaxed mt-2 mb-6">
        Choose how you&apos;ll use CivicSync.
      </p>

      <div className="grid grid-cols-2 gap-1 mb-2 p-1 bg-concrete rounded-full">
        {(["citizen", "organization"] as Role[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            aria-pressed={role === r}
            className={`py-2.5 rounded-full text-[14.5px] font-bold transition-colors ${
              role === r
                ? "bg-paper text-brand shadow-sm"
                : "text-slate hover:text-navy"
            }`}
          >
            {r === "citizen" ? "I'm a Citizen" : "I'm an Organization"}
          </button>
        ))}
      </div>
      <p className="text-[14px] text-slate mb-6 px-1">
        {role === "citizen"
          ? "Report problems in your area and follow them until they are fixed."
          : "Receive reports for the categories and areas you cover, and update their status."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {role === "citizen" ? (
          <div>
            <label htmlFor="name" className={labelClass}>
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
              <label htmlFor="orgName" className={labelClass}>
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
              <label htmlFor="orgType" className={labelClass}>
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
          <label htmlFor="email" className={labelClass}>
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
          <label htmlFor="password" className={labelClass}>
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
          <p className={errorBox} role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}