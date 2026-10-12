"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function ProtectedRoute({
  children,
  allowedRole,
}: {
  children: React.ReactNode;
  allowedRole?: "citizen" | "organization";
}) {
  const { user, checked } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!checked) return;
    if (!user) {
      router.replace("/login");
    } else if (allowedRole && user.role !== allowedRole) {
      router.replace(user.role === "organization" ? "/org" : "/dashboard");
    }
  }, [checked, user, allowedRole, router]);

  if (!checked || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#6B675F]">
        Checking your session…
      </div>
    );
  }

  return <>{children}</>;
}