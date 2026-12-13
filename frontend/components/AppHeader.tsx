"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import Logo from "@/components/Logo";

export default function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  const isOrg = user?.role === "organization";
  const home = isOrg ? "/org" : "/dashboard";
  const homeLabel = isOrg ? "Dashboard" : "My reports";
  const homeActive = pathname === home;

  return (
    <header className="sticky top-0 z-20 bg-paper border-b border-line">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 h-16">
        <div className="flex items-center gap-4 sm:gap-8">
          <Link href={home} aria-label="CivicSync home">
            <Logo />
          </Link>
          <nav className="flex items-center gap-1">
            <Link
              href={home}
              aria-current={homeActive ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-[14.5px] font-semibold transition-colors ${
                homeActive
                  ? "bg-brand-soft text-brand"
                  : "text-slate hover:bg-concrete hover:text-navy"
              }`}
            >
              {homeLabel}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {!isOrg && (
            <Link
              href="/reports/new"
              className="hidden sm:inline-flex items-center rounded-full bg-brand px-5 py-2.5 text-[14px] font-bold text-white hover:bg-brand-dark transition-colors"
            >
              Report a problem
            </Link>
          )}
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full bg-brand-soft text-brand font-bold flex items-center justify-center"
          >
            {user?.name?.[0]?.toUpperCase() ?? "?"}
          </span>
          <span className="hidden md:block text-[14px] font-semibold max-w-[160px] truncate">
            {user?.name}
          </span>
          <button
            onClick={handleLogout}
            className="text-[14px] font-semibold text-slate hover:text-navy underline underline-offset-4"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}