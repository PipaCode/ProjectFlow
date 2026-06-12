import { create } from "zustand";

interface UiStoreState {
  mobileSidebarOpen: boolean;
  globalSearch: string;
  setMobileSidebarOpen: (open: boolean) => void;
  setGlobalSearch: (value: string) => void;
}

export const useUiStore = create<UiStoreState>((set) => ({
  mobileSidebarOpen: false,
  globalSearch: "",
  setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
  setGlobalSearch: (globalSearch) => set({ globalSearch }),
}));
