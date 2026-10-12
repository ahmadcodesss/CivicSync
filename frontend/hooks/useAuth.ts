import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

export function useAuth() {
  const { user, loading, checked, fetchUser } = useAuthStore();

  useEffect(() => {
    if (!checked) fetchUser();
  }, [checked, fetchUser]);

  return { user, loading, checked };
}