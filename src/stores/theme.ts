import { create } from "zustand";

type Theme = "light" | "dark";
const KEY = "labos-theme";

interface ThemeState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
}

const apply = (t: Theme) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", t === "dark");
  root.setAttribute("dir", "rtl");
  root.setAttribute("lang", "ar");
  try {
    localStorage.setItem(KEY, t);
  } catch {}
};

// Always start with "dark" on both server and client to avoid hydration
// mismatch. Real preference is loaded in initTheme() after mount.
const initial: Theme = "dark";

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initial,
  setTheme: (t) => {
    apply(t);
    set({ theme: t });
  },
  toggle: () => {
    const next: Theme = get().theme === "dark" ? "light" : "dark";
    apply(next);
    set({ theme: next });
  },
}));

export const initTheme = () => {
  if (typeof window === "undefined") return;
  let stored: Theme | null = null;
  try {
    stored = localStorage.getItem(KEY) as Theme | null;
  } catch {}
  const t: Theme = stored ?? "dark";
  apply(t);
  useThemeStore.setState({ theme: t });
};
