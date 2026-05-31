import { Moon, Sun, GraduationCap, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { useThemeStore } from "@/stores/theme";
import { CURRENT_USER } from "@/stores/mock-data";
import { useAuthStore } from "@/stores/auth";
import { NotificationsDropdown } from "./notifications-dropdown";

export function TopBar() {
  const { theme, toggle } = useThemeStore();
  const signOut = useAuthStore((s) => s.signOut);
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleLogout = async () => {
    await signOut();
    toast.success("تم تسجيل الخروج");
    router.navigate({ to: "/login" });
  };

  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4"
      style={{
        background: "var(--top-bg)",
        borderColor: "var(--border-c)",
      }}
    >
      {/* Right: Logo */}
      <div className="flex items-center gap-3">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{
            background: "var(--accent-dim)",
            color: "var(--accent-c)",
          }}
        >
          <GraduationCap className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-bold" style={{ color: "var(--text-pri)" }}>
            LabOS — مختبرات هندسة الحاسوب
          </div>
          <div className="text-[10px]" style={{ color: "var(--text-sec)" }}>
            جامعة الكويت
          </div>
        </div>
      </div>

      {/* Left: actions */}
      <div className="flex items-center gap-2">
        <NotificationsDropdown />

        <button
          onClick={toggle}
          className="flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-[var(--accent-dim)]"
          style={{ color: "var(--text-pri)" }}
          aria-label="تبديل المظهر"
        >
          {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div
          className="flex items-center gap-2 rounded-full border px-3 py-1.5"
          style={{
            background: "var(--card-bg2)",
            borderColor: "var(--border-c)",
          }}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--success)" }} />
          <span className="text-xs font-medium" style={{ color: "var(--text-pri)" }}>
            {CURRENT_USER.name}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--accent-dim)]"
          style={{
            borderColor: "var(--border-c)",
            color: "var(--danger)",
          }}
          aria-label="تسجيل الخروج"
        >
          <LogOut className="h-4 w-4" />
          <span>خروج</span>
        </button>
      </div>
    </header>
  );
}
