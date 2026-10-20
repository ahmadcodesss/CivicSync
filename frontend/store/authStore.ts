// store/authStore.ts
import { create } from "zustand";
import { api } from "@/lib/api";

type User = {
  id: number;
  name: string;
  email: string;
  role: "citizen" | "organization";
  created_at: string;
};

type AuthState = {
  user: User | null;
  loading: boolean;
  checked: boolean;
  fetchUser: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  checked: false,
  fetchUser: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/auth/me");
      set({ user: res.data, loading: false, checked: true });
    } catch {
      set({ user: null, loading: false, checked: true });
    }
  },
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      set({ user: null, checked: true });
    }
  },
}));