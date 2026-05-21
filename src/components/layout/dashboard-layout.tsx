import { ReactNode, useEffect } from "react";
import { AppSidebar } from "./sidebar";
import { TopBar } from "./topbar";
import { initTheme } from "@/stores/theme";

export function DashboardLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    initTheme();
  }, []);
  return (
    <div
      dir="rtl"
      className="min-h-screen"
      style={{ background: "var(--page-bg)", color: "var(--text-pri)" }}
    >
      <AppSidebar />
      <div className="ms-[190px] flex min-h-screen flex-col">
        <TopBar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
