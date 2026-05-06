import { handleLogout } from "@/utils/helpers/logout";
import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,

  setUser: (userData) => set({ user: userData }),

  logout: () => {
    handleLogout()
    set({ user: null })
  },
}));
