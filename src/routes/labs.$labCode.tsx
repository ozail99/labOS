import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const Route = createFileRoute("/labs/$labCode")({
  head: ({ params }) => ({
    meta: [{ title: `${params.labCode} — المختبرات — LabOS` }],
  }),
  component: LabDetailPage,
});

function LabDetailPage() {
  const { labCode } = Route.useParams();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/labs"
          className="inline-flex items-center gap-1 text-xs"
          style={{ color: "var(--accent-c)" }}
        >
          <ArrowRight className="h-3.5 w-3.5" />
          العودة للمختبرات
        </Link>
        <div
          className="rounded-xl border p-8"
          style={{ background: "var(--card-bg)", borderColor: "var(--border-c)" }}
        >
          <div className="text-xs font-medium" style={{ color: "var(--text-sec)" }}>
            {labCode}
          </div>
          <h1 className="mt-2 text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
            تفاصيل المختبر
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--text-sec)" }}>
            صفحة تفاصيل المختبر قيد الإنشاء — ستحتوي على قائمة الأجهزة والأعطال وسجل الفحوصات.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
