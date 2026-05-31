import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  Building2,
  AlertTriangle,
  FileText,
  UserPlus,
  BarChart3,
  Settings,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useLabStore, CURRENT_USER } from "@/stores/mock-data";
import { AvatarBadge } from "@/components/avatar-badge";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/dashboard", label: "الرئيسية", icon: Home },
  { to: "/labs", label: "المختبرات", icon: Building2, badgeKey: "openIssues" as const },
  { to: "/issues", label: "البلاغات", icon: AlertTriangle },
  { to: "/notes", label: "الملاحظات", icon: FileText },
  { to: "/requests", label: "طلبات الدكاترة", icon: UserPlus },
  { to: "/reports", label: "التقارير", icon: BarChart3 },
  { to: "/whatsapp", label: "واتساب", icon: MessageCircle },
  { to: "/settings", label: "الإعدادات", icon: Settings },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

function useWhatsAppOpenCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    async function fetchCount() {
      const { count: n } = await sb
        .from("whatsapp_messages")
        .select("id", { count: "exact", head: true })
        .eq("status", "open");
      setCount((n as number | null) ?? 0);
    }

    void fetchCount();

    const channel = supabase
      .channel("sidebar_whatsapp_count")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .on("postgres_changes" as any, { event: "*", schema: "public", table: "whatsapp_messages" }, () => {
        void fetchCount();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  return count;
}

export function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const metrics = useLabStore((s) => s.metrics);
  const whatsappOpenCount = useWhatsAppOpenCount();

  return (
    <aside
      className="fixed inset-y-0 right-0 z-40 flex w-[190px] flex-col border-s"
      style={{
        background: "var(--side-bg)",
        borderColor: "var(--border-c)",
      }}
    >
      {/* Header */}
      <div
        className="flex h-14 items-center gap-2 border-b px-4"
        style={{ borderColor: "var(--border-c)" }}
      >
        <div
          className="flex h-8 w-8 items-center justify-center rounded-md font-bold"
          style={{
            background: "var(--accent-c)",
            color: "var(--page-bg)",
          }}
        >
          L
        </div>
        <div className="leading-tight">
          <div className="text-sm font-bold" style={{ color: "var(--text-pri)" }}>
            LabOS
          </div>
          <div className="text-[10px]" style={{ color: "var(--text-sec)" }}>
            هندسة الحاسوب
          </div>
        </div>
      </div>

      {/* Back to portal */}
      <div className="px-2 pt-3">
        <Link
          to="/portal"
          className="flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold transition-colors hover:bg-[var(--accent-dim)]"
          style={{
            borderColor: "var(--border-c)",
            color: "var(--accent-c)",
          }}
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى البوابة</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {NAV.map((item) => {
          const active = path === item.to || path.startsWith(item.to + "/");
          const badge =
            item.to === "/whatsapp"
              ? whatsappOpenCount
              : item.badgeKey
                ? metrics[item.badgeKey]
                : 0;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group relative mb-1 flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors"
              style={{
                color: active ? "var(--accent-c)" : "var(--text-sec)",
                background: active ? "var(--accent-dim)" : "transparent",
                borderInlineEnd: active ? "2px solid var(--accent-c)" : "2px solid transparent",
              }}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 truncate">{item.label}</span>
              {badge > 0 && (
                <span
                  className="font-latin tabular flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white"
                  style={{ background: "var(--danger)" }}
                >
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div
        className="flex items-center gap-3 border-t px-3 py-3"
        style={{ borderColor: "var(--border-c)" }}
      >
        <AvatarBadge initials={CURRENT_USER.initials} color={CURRENT_USER.color} size={36} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-xs font-semibold" style={{ color: "var(--text-pri)" }}>
            {CURRENT_USER.name}
          </div>
          <div className="text-[10px]" style={{ color: "var(--text-sec)" }}>
            مشرف فني
          </div>
        </div>
      </div>
    </aside>
  );
}
