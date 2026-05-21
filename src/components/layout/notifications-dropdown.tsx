import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useLabStore } from "@/stores/mock-data";

const TONE: Record<string, string> = {
  danger: "var(--danger)",
  warn: "var(--accent-c)",
  info: "var(--info)",
  success: "var(--success)",
};

export function NotificationsDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { notifications, markAllRead } = useLabStore();
  const unread = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-[var(--accent-dim)]"
        style={{ color: "var(--text-pri)" }}
        aria-label="الإشعارات"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span
            className="font-latin tabular absolute -top-1 -left-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
            style={{ background: "var(--danger)" }}
          >
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute end-0 z-50 mt-2 w-[300px] overflow-hidden rounded-lg border shadow-2xl"
          style={{
            background: "var(--card-bg)",
            borderColor: "var(--border-c)",
          }}
        >
          <div
            className="flex items-center justify-between border-b px-4 py-3"
            style={{ borderColor: "var(--border-c)" }}
          >
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-pri)" }}>
              الإشعارات
            </h3>
            <button
              onClick={markAllRead}
              className="text-[11px] font-medium hover:underline"
              style={{ color: "var(--accent-c)" }}
            >
              تعليم الكل مقروء
            </button>
          </div>
          <ul className="max-h-[400px] overflow-y-auto">
            {notifications.map((n) => (
              <li
                key={n.id}
                className="flex items-start gap-3 border-b px-4 py-3 last:border-0 transition-colors hover:bg-[var(--card-bg2)]"
                style={{ borderColor: "var(--border-c)" }}
              >
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{ background: TONE[n.tone] }}
                />
                <div className="min-w-0 flex-1">
                  <div
                    className="truncate text-xs font-semibold"
                    style={{ color: "var(--text-pri)" }}
                  >
                    {n.title}
                  </div>
                  <div className="mt-0.5 truncate text-[11px]" style={{ color: "var(--text-sec)" }}>
                    {n.subtitle}
                  </div>
                  <div
                    className="font-latin tabular mt-1 text-[10px]"
                    style={{ color: "var(--text-sec)" }}
                  >
                    {n.time}
                  </div>
                </div>
                {n.unread && (
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                    style={{ background: "var(--accent-c)" }}
                  />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
