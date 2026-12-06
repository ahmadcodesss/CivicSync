"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function AppHeader() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <header className="flex items-center justify-between px-8 py-5 border-b border-[#E4E0D8]">
      <div className="flex items-center gap-2.5">
        <span className="w-7 h-7 rounded-md bg-[#D9900F] text-white flex items-center justify-center font-bold text-[13px]">
          C
        </span>
        <span className="font-bold text-[17px] tracking-tight">CivicSync</span>
      </div>
      <div className="flex items-center gap-5">
        <span className="text-[13.5px] text-[#6B675F]">{user?.name}</span>
        <button
          onClick={handleLogout}
          className="text-[13.5px] font-semibold text-[#0F5C56] hover:underline"
        >
          Log out
        </button>
      </div>
    </header>
  );
}