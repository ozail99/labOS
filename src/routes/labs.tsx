import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Monitor,
  AlertTriangle,
  Projector,
  UserCircle2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const Route = createFileRoute("/labs")({
  head: () => ({
    meta: [
      { title: "المختبرات — LabOS" },
      { name: "description", content: "قائمة مختبرات قسم هندسة الحاسوب وحالتها." },
    ],
  }),
  component: LabsPage,
});

type LabStatus = "ok" | "fault";

interface Lab {
  code: string;
  name: string;
  pcCount: number;
  issues: number;
  projector: "ok" | "fault";
  status: LabStatus;
  technician: string;
}

const LABS: Lab[] = [
  {
    code: "LAB-01",
    name: "حاسب آلي — أ",
    pcCount: 25,
    issues: 0,
    projector: "ok",
    status: "ok",
    technician: "أحمد",
  },
  {
    code: "LAB-03",
    name: "حاسب آلي — ج",
    pcCount: 25,
    issues: 2,
    projector: "fault",
    status: "fault",
    technician: "أحمد",
  },
  {
    code: "LAB-07",
    name: "مختبر الشبكات",
    pcCount: 20,
    issues: 1,
    projector: "ok",
    status: "fault",
    technician: "محمد",
  },
  {
    code: "LAB-12",
    name: "مختبر البرمجيات",
    pcCount: 30,
    issues: 0,
    projector: "ok",
    status: "ok",
    technician: "سالم",
  },
  {
    code: "LAB-15",
    name: "قواعد البيانات",
    pcCount: 22,
    issues: 0,
    projector: "ok",
    status: "ok",
    technician: "محمد",
  },
  {
    code: "LAB-19",
    name: "الذكاء الاصطناعي",
    pcCount: 28,
    issues: 1,
    projector: "fault",
    status: "fault",
    technician: "سالم",
  },
];

type Filter = "all" | "ok" | "fault";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "ok", label: "سليم" },
  { key: "fault", label: "عطل" },
];

function LabsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = LABS.filter((l) => filter === "all" || l.status === filter);

  const okColor = "var(--success, #10b981)";
  const faultColor = "var(--danger, #ef4444)";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
              المختبرات
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
              عرض حالة المختبرات والأجهزة والفنيين المسؤولين.
            </p>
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
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((lab) => {
            const tone = lab.status === "ok" ? okColor : faultColor;
            return (
              <Link
                key={lab.code}
                to="/labs/$labCode"
                params={{ labCode: lab.code }}
                className="group relative flex flex-col gap-4 overflow-hidden rounded-xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                style={{
                  background: "var(--card-bg)",
                  borderColor: "var(--border-c)",
                  borderTop: `2px solid ${tone}`,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div
                      className="text-[11px] font-medium tracking-wide"
                      style={{ color: "var(--text-sec)" }}
                    >
                      {lab.code}
                    </div>
                    <h2
                      className="mt-1 truncate text-base font-bold"
                      style={{ color: "var(--text-pri)" }}
                    >
                      {lab.name}
                    </h2>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      background: `color-mix(in oklab, ${tone} 15%, transparent)`,
                      color: tone,
                    }}
                  >
                    {lab.status === "ok" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <XCircle className="h-3 w-3" />
                    )}
                    {lab.status === "ok" ? "سليم" : "عطل"}
                  </span>
                </div>

                <div
                  className="grid grid-cols-3 gap-2 rounded-lg border p-3"
                  style={{
                    borderColor: "var(--border-c)",
                    background: "var(--card-bg2, var(--page-bg))",
                  }}
                >
                  <Stat icon={Monitor} label="جهاز" value={String(lab.pcCount)} />
                  <Stat
                    icon={AlertTriangle}
                    label="أعطال"
                    value={String(lab.issues)}
                    tone={lab.issues > 0 ? faultColor : undefined}
                  />
                  <Stat
                    icon={Projector}
                    label="بروجكتر"
                    value={lab.projector === "ok" ? "سليم" : "عطل"}
                    tone={lab.projector === "ok" ? okColor : faultColor}
                  />
                </div>

                <div
                  className="flex items-center justify-between border-t pt-3"
                  style={{ borderColor: "var(--border-c)" }}
                >
                  <div
                    className="flex items-center gap-2 text-xs"
                    style={{ color: "var(--text-sec)" }}
                  >
                    <UserCircle2 className="h-4 w-4" />
                    <span>
                      الفني: <span style={{ color: "var(--text-pri)" }}>{lab.technician}</span>
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-1.5 text-[11px]"
                    style={{ color: "var(--text-sec)" }}
                  >
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{
                        background: tone,
                        boxShadow: `0 0 0 3px color-mix(in oklab, ${tone} 20%, transparent)`,
                      }}
                    />
                    آخر فحص
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {visible.length === 0 && (
          <div
            className="rounded-xl border py-16 text-center text-sm"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--border-c)",
              color: "var(--text-sec)",
            }}
          >
            لا توجد مختبرات مطابقة للتصفية.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Monitor;
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <Icon className="h-4 w-4" style={{ color: tone ?? "var(--text-sec)" }} />
      <div className="text-sm font-bold" style={{ color: tone ?? "var(--text-pri)" }}>
        {value}
      </div>
      <div className="text-[10px]" style={{ color: "var(--text-sec)" }}>
        {label}
      </div>
    </div>
  );
}
