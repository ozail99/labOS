import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { MessageCircle, Phone, Clock, CheckCircle2, Loader2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/whatsapp")({
  head: () => ({
    meta: [
      { title: "واتساب — LabOS" },
      { name: "description", content: "رسائل واتساب الواردة من المختبرات." },
    ],
  }),
  component: WhatsAppPage,
});

export interface WhatsAppMessage {
  id: string;
  message_id: string;
  from_number: string;
  from_name: string | null;
  body: string | null;
  timestamp: number | null;
  status: "open" | "in_progress" | "done";
  assigned_to: string | null;
  lab_tag: string | null;
  type: string | null;
  created_at: string;
}

type StatusFilter = "all" | "open" | "in_progress" | "done";

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "open", label: "مفتوح" },
  { key: "in_progress", label: "قيد التنفيذ" },
  { key: "done", label: "منجز" },
];

const STATUS_LABEL: Record<WhatsAppMessage["status"], string> = {
  open: "مفتوح",
  in_progress: "قيد التنفيذ",
  done: "منجز",
};

const STATUS_STYLE: Record<WhatsAppMessage["status"], { bg: string; color: string }> = {
  open: { bg: "color-mix(in oklab, var(--danger) 15%, transparent)", color: "var(--danger)" },
  in_progress: { bg: "color-mix(in oklab, var(--accent-c) 15%, transparent)", color: "var(--accent-c)" },
  done: { bg: "color-mix(in oklab, var(--success) 15%, transparent)", color: "var(--success)" },
};

function getInitials(name: string | null, phone: string): string {
  if (!name) return phone.slice(-2);
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] ?? "") + (parts[1][0] ?? "");
  return parts[0].slice(0, 2);
}

const AVATAR_COLORS = [
  "var(--info)", "var(--accent-c)", "var(--purple)", "var(--teal)", "var(--danger)",
];

function getAvatarColor(phone: string): string {
  let hash = 0;
  for (let i = 0; i < phone.length; i++) hash = (hash * 31 + phone.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length] ?? "var(--accent-c)";
}

function formatTime(msg: WhatsAppMessage): string {
  const ms = msg.timestamp ? msg.timestamp * 1000 : Date.parse(msg.created_at);
  if (!ms) return "";
  return new Date(ms).toLocaleString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  });
}

// Use `any` to work around the untyped whatsapp_messages table
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

function WhatsAppPage() {
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const { data } = await sb
        .from("whatsapp_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (!cancelled) {
        setMessages((data as WhatsAppMessage[]) ?? []);
        setLoading(false);
      }
    }

    void load();

    const channel = supabase
      .channel("whatsapp_messages_realtime")
      .on(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        "postgres_changes" as any,
        { event: "*", schema: "public", table: "whatsapp_messages" },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (payload: any) => {
          const e = payload.eventType as string;
          if (e === "INSERT") {
            setMessages((prev) => [payload.new as WhatsAppMessage, ...prev]);
          } else if (e === "UPDATE") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === (payload.new as WhatsAppMessage).id ? (payload.new as WhatsAppMessage) : m,
              ),
            );
          } else if (e === "DELETE") {
            setMessages((prev) =>
              prev.filter((m) => m.id !== (payload.old as WhatsAppMessage).id),
            );
          }
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, []);

  async function changeStatus(id: string, next: WhatsAppMessage["status"]) {
    setUpdating(id);
    await sb.from("whatsapp_messages").update({ status: next }).eq("id", id);
    setUpdating(null);
  }

  const visible = messages.filter((m) => filter === "all" || m.status === filter);
  const openCount = messages.filter((m) => m.status === "open").length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1
              className="flex items-center gap-2 text-2xl font-bold"
              style={{ color: "var(--text-pri)" }}
            >
              <MessageCircle className="h-6 w-6" style={{ color: "var(--accent-c)" }} />
              رسائل واتساب
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
              الرسائل الواردة عبر قناة واتساب.
            </p>
          </div>
          {openCount > 0 && (
            <div
              className="rounded-lg px-3 py-1.5 text-sm font-semibold"
              style={{
                background: "color-mix(in oklab, var(--danger) 15%, transparent)",
                color: "var(--danger)",
              }}
            >
              {openCount} مفتوح
            </div>
          )}
        </div>

        {/* Filter tabs */}
        <div
          className="inline-flex items-center gap-1 rounded-lg border p-1"
          style={{ background: "var(--card-bg)", borderColor: "var(--border-c)" }}
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className="rounded-md px-4 py-1.5 text-xs font-medium transition-colors"
                style={{
                  background: active ? "var(--accent-dim)" : "transparent",
                  color: active ? "var(--accent-c)" : "var(--text-sec)",
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Messages list */}
        <section
          className="overflow-hidden rounded-xl border"
          style={{ background: "var(--card-bg)", borderColor: "var(--border-c)" }}
        >
          {loading ? (
            <div
              className="flex items-center justify-center gap-2 py-16 text-sm"
              style={{ color: "var(--text-sec)" }}
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              جارٍ التحميل…
            </div>
          ) : visible.length === 0 ? (
            <div className="py-16 text-center text-sm" style={{ color: "var(--text-sec)" }}>
              لا توجد رسائل مطابقة.
            </div>
          ) : (
            visible.map((msg) => {
              const color = getAvatarColor(msg.from_number);
              const inits = getInitials(msg.from_name, msg.from_number);
              const style = STATUS_STYLE[msg.status];
              const isUpdating = updating === msg.id;

              return (
                <div
                  key={msg.id}
                  className="flex items-center gap-3 border-b px-4 py-3 last:border-0"
                  style={{ borderColor: "var(--border-c)" }}
                >
                  {/* Avatar */}
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ background: color }}
                  >
                    {inits}
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="truncate text-sm font-semibold"
                        style={{ color: "var(--text-pri)" }}
                      >
                        {msg.from_name || msg.from_number}
                      </span>
                      <span
                        className="flex shrink-0 items-center gap-1 text-[11px]"
                        style={{ color: "var(--text-sec)" }}
                      >
                        <Phone className="h-3 w-3" />
                        {msg.from_number}
                      </span>
                    </div>
                    <p
                      className="mt-0.5 truncate text-xs"
                      style={{ color: "var(--text-sec)" }}
                    >
                      {msg.body || "(لا يوجد نص)"}
                    </p>
                  </div>

                  {/* Timestamp */}
                  <div
                    className="flex shrink-0 items-center gap-1 text-[11px]"
                    style={{ color: "var(--text-sec)" }}
                  >
                    <Clock className="h-3 w-3" />
                    <span className="font-latin">{formatTime(msg)}</span>
                  </div>

                  {/* Status badge */}
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                    style={{ background: style.bg, color: style.color }}
                  >
                    {STATUS_LABEL[msg.status]}
                  </span>

                  {/* Action buttons */}
                  <div className="ms-1 flex shrink-0 items-center gap-1">
                    {msg.status === "open" && (
                      <button
                        disabled={isUpdating}
                        onClick={() => changeStatus(msg.id, "in_progress")}
                        className="rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
                        style={{ background: "var(--accent-c)", color: "#fff" }}
                      >
                        {isUpdating ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          "استلم"
                        )}
                      </button>
                    )}
                    {msg.status === "in_progress" && (
                      <button
                        disabled={isUpdating}
                        onClick={() => changeStatus(msg.id, "done")}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
                        style={{
                          background: "color-mix(in oklab, var(--success) 15%, transparent)",
                          color: "var(--success)",
                        }}
                      >
                        {isUpdating ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            أنجز
                          </>
                        )}
                      </button>
                    )}
                    {msg.status === "done" && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          background: "color-mix(in oklab, var(--success) 15%, transparent)",
                          color: "var(--success)",
                        }}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        منجز
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
