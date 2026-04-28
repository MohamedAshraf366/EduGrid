import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/types/domain";

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  profileId?: string;
}

interface AuthState {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  switchRole: (user: AuthUser) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
      switchRole: (user) => set({ user }),
    }),
    { name: "edugrid-auth-v1" },
  ),
);
