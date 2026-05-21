import { createFileRoute } from "@tanstack/react-router";
import {
  Download,
  FileBarChart,
  TrendingUp,
  Building2,
  AlertOctagon,
  ClipboardCheck,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "التقارير — LabOS" },
      { name: "description", content: "تقارير الأداء والإحصاءات الدورية للمختبرات." },
    ],
  }),
  component: ReportsPage,
});

const SUMMARY = [
  { label: "بلاغات هذا الشهر", value: 42, icon: AlertOctagon, tone: "var(--danger)" },
  { label: "فحوصات مكتملة", value: 168, icon: ClipboardCheck, tone: "var(--success)" },
  { label: "معدّل الاستجابة", value: "24د", icon: TrendingUp, tone: "var(--accent-c)" },
  { label: "مختبرات نشطة", value: 6, icon: Building2, tone: "var(--info)" },
];

const REPORTS = [
  { id: "rep1", title: "تقرير أداء المختبرات الشهري", period: "أبريل 2026", size: "1.2 MB" },
  { id: "rep2", title: "ملخص البلاغات الأسبوعي", period: "الأسبوع 18", size: "420 KB" },
  { id: "rep3", title: "إحصاءات الفنيين", period: "الربع الأول 2026", size: "780 KB" },
  { id: "rep4", title: "حالة الأجهزة والصيانة", period: "أبريل 2026", size: "950 KB" },
];

const BARS = [
  { label: "LAB-01", value: 95 },
  { label: "LAB-03", value: 60 },
  { label: "LAB-07", value: 75 },
  { label: "LAB-12", value: 100 },
  { label: "LAB-15", value: 88 },
  { label: "LAB-19", value: 70 },
];

function ReportsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
            التقارير
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
            تقارير الأداء والإحصاءات القابلة للطباعة والتصدير.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUMMARY.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border p-5"
              style={{
                background: "var(--card-bg)",
                borderColor: "var(--border-c)",
                borderTop: `3px solid ${s.tone}`,
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs" style={{ color: "var(--text-sec)" }}>
                    {s.label}
                  </div>
                  <div
                    className="font-latin tabular mt-2 text-2xl font-bold"
                    style={{ color: "var(--text-pri)" }}
                  >
                    {s.value}
                  </div>
                </div>
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-lg"
                  style={{
                    background: `color-mix(in oklab, ${s.tone} 12%, transparent)`,
                    color: s.tone,
                  }}
                >
                  <s.icon className="h-4 w-4" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <section
            className="overflow-hidden rounded-xl border lg:col-span-2"
            style={{ background: "var(--card-bg)", borderColor: "var(--border-c)" }}
          >
            <header className="border-b px-4 py-3" style={{ borderColor: "var(--border-c)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-pri)" }}>
                نسبة جاهزية المختبرات
              </h2>
            </header>
            <div className="space-y-3 p-5">
              {BARS.map((b) => (
                <div key={b.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-latin tabular" style={{ color: "var(--text-pri)" }}>
                      {b.label}
                    </span>
                    <span className="font-latin tabular" style={{ color: "var(--text-sec)" }}>
                      {b.value}%
                    </span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full"
                    style={{ background: "var(--card-bg2)" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${b.value}%`, background: "var(--accent-c)" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            className="overflow-hidden rounded-xl border"
            style={{ background: "var(--card-bg)", borderColor: "var(--border-c)" }}
          >
            <header className="border-b px-4 py-3" style={{ borderColor: "var(--border-c)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-pri)" }}>
                التقارير المتاحة
              </h2>
            </header>
            <ul>
              {REPORTS.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center gap-3 border-b px-4 py-3 last:border-0"
                  style={{ borderColor: "var(--border-c)" }}
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: "var(--accent-dim)", color: "var(--accent-c)" }}
                  >
                    <FileBarChart className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="truncate text-xs font-semibold"
                      style={{ color: "var(--text-pri)" }}
                    >
                      {r.title}
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-sec)" }}>
                      {r.period} · {r.size}
                    </div>
                  </div>
                  <button
                    className="flex h-8 w-8 items-center justify-center rounded-md"
                    style={{ background: "var(--accent-c)", color: "#fff" }}
                    aria-label="تنزيل"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
