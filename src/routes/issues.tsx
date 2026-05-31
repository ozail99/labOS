import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Clock, CheckCircle2, AlertOctagon } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useLabStore, CURRENT_USER, type Issue } from "@/stores/mock-data";
import { AvatarBadge } from "@/components/avatar-badge";
import { NewIssueDialog } from "@/components/new-issue-dialog";

export const Route = createFileRoute("/issues")({
  head: () => ({
    meta: [
      { title: "البلاغات — LabOS" },
      { name: "description", content: "إدارة بلاغات الأعطال في مختبرات هندسة الحاسوب." },
    ],
  }),
  component: IssuesPage,
});

const PRIORITY_COLOR: Record<Issue["priority"], string> = {
  high: "var(--danger)",
  med: "var(--accent-c)",
  low: "var(--success)",
};

const PRIORITY_LABEL: Record<Issue["priority"], string> = {
  high: "عاجل",
  med: "متوسط",
  low: "منخفض",
};

type StatusFilter = "all" | Issue["status"];

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "open", label: "مفتوح" },
  { key: "claimed", label: "قيد المعالجة" },
  { key: "done", label: "مكتمل" },
];

function IssuesPage() {
  const { issues, claim } = useLabStore();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const visible = issues.filter((i) => filter === "all" || i.status === filter);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
              البلاغات
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
              جميع البلاغات الواردة من المختبرات.
            </p>
          </div>
          <NewIssueDialog
            trigger={
              <button
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{ background: "var(--accent-c)", color: "#fff" }}
              >
                <Plus className="h-4 w-4" />
                بلاغ جديد
              </button>
            }
          />
        </div>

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

        <section
          className="overflow-hidden rounded-xl border"
          style={{ background: "var(--card-bg)", borderColor: "var(--border-c)" }}
        >
          {visible.length === 0 ? (
            <div className="py-16 text-center text-sm" style={{ color: "var(--text-sec)" }}>
              لا توجد بلاغات مطابقة.
            </div>
          ) : (
            visible.map((issue) => (
              <div
                key={issue.id}
                className="flex items-center gap-3 border-b px-4 py-3 last:border-0"
                style={{ borderColor: "var(--border-c)" }}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: PRIORITY_COLOR[issue.priority] }}
                />
                <span
                  className="font-latin tabular shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    background: "var(--card-bg2)",
                    color: "var(--text-pri)",
                    border: "1px solid var(--border-c)",
                  }}
                >
                  {issue.lab}
                </span>
                <span
                  className="font-latin tabular shrink-0 text-[11px]"
                  style={{ color: "var(--text-sec)" }}
                >
                  {issue.device}
                </span>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    background: `color-mix(in oklab, ${PRIORITY_COLOR[issue.priority]} 14%, transparent)`,
                    color: PRIORITY_COLOR[issue.priority],
                  }}
                >
                  {PRIORITY_LABEL[issue.priority]}
                </span>
                <p className="min-w-0 flex-1 truncate text-sm" style={{ color: "var(--text-pri)" }}>
                  {issue.text}
                </p>
                <div
                  className="flex shrink-0 items-center gap-1 text-[11px]"
                  style={{ color: "var(--text-sec)" }}
                >
                  <Clock className="h-3 w-3" />
                  <span>{issue.time}</span>
                </div>
                <div className="ms-2 w-[160px] shrink-0 text-end">
                  {issue.status === "open" && (
                    <button
                      onClick={() => claim(issue.id, CURRENT_USER)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                      style={{ background: "var(--accent-c)", color: "#fff" }}
                    >
                      <AlertOctagon className="h-3 w-3" />
                      استلم
                    </button>
                  )}
                  {issue.status === "claimed" && issue.assignee && (
                    <div className="inline-flex items-center gap-2">
                      <AvatarBadge
                        initials={issue.assignee.initials}
                        color={issue.assignee.color}
                        size={22}
                      />
                      <span
                        className="text-[11px] font-medium"
                        style={{ color: "var(--text-sec)" }}
                      >
                        {issue.assignee.name}
                      </span>
                    </div>
                  )}
                  {issue.status === "done" && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        background: "color-mix(in oklab, var(--success) 15%, transparent)",
                        color: "var(--success)",
                      }}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      مكتمل
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
