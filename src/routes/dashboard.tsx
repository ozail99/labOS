import { createFileRoute } from "@tanstack/react-router";
import {
  Plus,
  Building2,
  AlertOctagon,
  ClipboardCheck,
  UserPlus,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useLabStore, CURRENT_USER, type Issue } from "@/stores/mock-data";
import { AvatarBadge } from "@/components/avatar-badge";
import { NewIssueDialog } from "@/components/new-issue-dialog";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم — LabOS" },
      { name: "description", content: "لوحة تحكم نظام LabOS لإدارة المختبرات." },
    ],
  }),
  component: DashboardPage,
});

const PRIORITY_COLOR: Record<Issue["priority"], string> = {
  high: "var(--danger)",
  med: "var(--accent-c)",
  low: "var(--success)",
};

function todayArabic() {
  const fmt = new Intl.DateTimeFormat("ar-KW", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return fmt.format(new Date());
}

function MetricCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: number;
  tone: string;
  icon: typeof Building2;
}) {
  return (
    <div
      className="relative overflow-hidden rounded-xl border p-5"
      style={{
        background: "var(--card-bg)",
        borderColor: "var(--border-c)",
        borderTop: `3px solid ${tone}`,
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-medium" style={{ color: "var(--text-sec)" }}>
            {label}
          </div>
          <div
            className="font-latin tabular mt-2 text-3xl font-bold"
            style={{ color: "var(--text-pri)" }}
          >
            {value}
          </div>
        </div>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ background: "color-mix(in oklab, " + tone + " 12%, transparent)", color: tone }}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

function TaskRow({ issue }: { issue: Issue }) {
  const claim = useLabStore((s) => s.claim);
  return (
    <div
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
      {issue.kind === "software" && (
        <span
          className="shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold"
          style={{
            background: "color-mix(in oklab, var(--info) 15%, transparent)",
            color: "var(--info)",
            border: "1px solid color-mix(in oklab, var(--info) 35%, transparent)",
          }}
        >
          طلب برنامج
        </span>
      )}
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

      <div className="ms-2 w-[150px] shrink-0 text-end">
        {issue.status === "open" && (
          <button
            onClick={() => claim(issue.id, CURRENT_USER)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{
              background: "var(--accent-c)",
              color: "var(--page-bg)",
            }}
          >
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
            <span className="text-[11px] font-medium" style={{ color: "var(--text-sec)" }}>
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
  );
}

function DashboardPage() {
  const { metrics, issues, inspections, notifications } = useLabStore();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Greeting */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
              صباح الخير، {CURRENT_USER.name}
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
              {todayArabic()}
            </p>
          </div>
          <NewIssueDialog
            trigger={
              <button
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  background: "var(--accent-c)",
                  color: "#fff",
                }}
              >
                <Plus className="h-4 w-4" />
                بلاغ جديد
              </button>
            }
          />
        </div>

        {/* Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="المختبرات"
            value={metrics.labs}
            tone="var(--accent-c)"
            icon={Building2}
          />
          <MetricCard
            label="أعطال مفتوحة"
            value={metrics.openIssues}
            tone="var(--danger)"
            icon={AlertOctagon}
          />
          <MetricCard
            label="فحص اليوم"
            value={metrics.todayChecks}
            tone="var(--success)"
            icon={ClipboardCheck}
          />
          <MetricCard
            label="طلبات الدكاترة"
            value={metrics.requests}
            tone="var(--info)"
            icon={UserPlus}
          />
        </div>

        {/* Two-column layout */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Open Tasks (wider) */}
          <section
            className="overflow-hidden rounded-xl border lg:col-span-2"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--border-c)",
            }}
          >
            <header
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: "var(--border-c)" }}
            >
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-pri)" }}>
                المهام المفتوحة
              </h2>
              <span className="font-latin tabular text-xs" style={{ color: "var(--text-sec)" }}>
                {issues.filter((i) => i.status !== "done").length} مهمة
              </span>
            </header>
            <div>
              {issues.map((i) => (
                <TaskRow key={i.id} issue={i} />
              ))}
            </div>
          </section>

          {/* Right column */}
          <div className="flex flex-col gap-4">
            {/* Inspection progress */}
            <section
              className="overflow-hidden rounded-xl border"
              style={{
                background: "var(--card-bg)",
                borderColor: "var(--border-c)",
              }}
            >
              <header className="border-b px-4 py-3" style={{ borderColor: "var(--border-c)" }}>
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-pri)" }}>
                  تقدّم الفحص اليومي
                </h2>
              </header>
              <ul className="space-y-3 p-4">
                {inspections.map((row) => (
                  <li key={row.tech.id} className="flex items-center gap-3">
                    <AvatarBadge initials={row.tech.initials} color={row.tech.color} size={28} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span
                          className="truncate text-xs font-medium"
                          style={{ color: "var(--text-pri)" }}
                        >
                          {row.tech.name}
                        </span>
                        <span
                          className="font-latin tabular text-[11px] font-semibold"
                          style={{ color: "var(--text-sec)" }}
                        >
                          {row.pct}%
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-1.5 overflow-hidden rounded-full"
                        style={{ background: "var(--card-bg2)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${row.pct}%`,
                            background: "var(--accent-c)",
                          }}
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Latest notifications */}
            <section
              className="overflow-hidden rounded-xl border"
              style={{
                background: "var(--card-bg)",
                borderColor: "var(--border-c)",
              }}
            >
              <header className="border-b px-4 py-3" style={{ borderColor: "var(--border-c)" }}>
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-pri)" }}>
                  أحدث الإشعارات
                </h2>
              </header>
              <ul>
                {notifications.slice(0, 4).map((n) => {
                  const tone =
                    n.tone === "danger"
                      ? "var(--danger)"
                      : n.tone === "warn"
                        ? "var(--accent-c)"
                        : n.tone === "info"
                          ? "var(--info)"
                          : "var(--success)";
                  return (
                    <li
                      key={n.id}
                      className="flex items-start gap-3 border-b px-4 py-2.5 last:border-0"
                      style={{ borderColor: "var(--border-c)" }}
                    >
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ background: tone }}
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate text-xs font-medium"
                          style={{ color: "var(--text-pri)" }}
                        >
                          {n.title}
                        </div>
                        <div className="truncate text-[11px]" style={{ color: "var(--text-sec)" }}>
                          {n.subtitle}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
