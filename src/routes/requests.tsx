import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, XCircle, Clock, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const Route = createFileRoute("/requests")({
  head: () => ({
    meta: [
      { title: "طلبات الدكاترة — LabOS" },
      { name: "description", content: "طلبات أعضاء هيئة التدريس بانتظار المعالجة." },
    ],
  }),
  component: RequestsPage,
});

type Status = "pending" | "approved" | "rejected";

interface DocRequest {
  id: string;
  doctor: string;
  course: string;
  lab: string;
  date: string;
  slot: string;
  status: Status;
}

const INITIAL: DocRequest[] = [
  {
    id: "r1",
    doctor: "د. منى الحربي",
    course: "هياكل بيانات",
    lab: "LAB-12",
    date: "الأحد 10/5",
    slot: "8:00 - 10:00",
    status: "pending",
  },
  {
    id: "r2",
    doctor: "د. عبدالله السالم",
    course: "شبكات الحاسوب",
    lab: "LAB-07",
    date: "الإثنين 11/5",
    slot: "10:00 - 12:00",
    status: "pending",
  },
  {
    id: "r3",
    doctor: "د. هند العتيبي",
    course: "قواعد بيانات",
    lab: "LAB-15",
    date: "الثلاثاء 12/5",
    slot: "1:00 - 3:00",
    status: "approved",
  },
  {
    id: "r4",
    doctor: "د. خالد الفهد",
    course: "ذكاء اصطناعي",
    lab: "LAB-19",
    date: "الأربعاء 13/5",
    slot: "9:00 - 11:00",
    status: "pending",
  },
];

const STATUS_META: Record<Status, { label: string; color: string }> = {
  pending: { label: "بانتظار", color: "var(--accent-c)" },
  approved: { label: "موافق", color: "var(--success)" },
  rejected: { label: "مرفوض", color: "var(--danger)" },
};

function RequestsPage() {
  const [reqs, setReqs] = useState(INITIAL);

  const update = (id: string, status: Status) => {
    setReqs((s) => s.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success(status === "approved" ? "تم القبول" : "تم الرفض");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
            طلبات الدكاترة
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
            طلبات الحجز والمعدات من أعضاء هيئة التدريس.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {reqs.map((r) => {
            const meta = STATUS_META[r.status];
            return (
              <article
                key={r.id}
                className="rounded-xl border p-5"
                style={{
                  background: "var(--card-bg)",
                  borderColor: "var(--border-c)",
                  borderTop: `2px solid ${meta.color}`,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: "var(--accent-dim)", color: "var(--accent-c)" }}
                    >
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold" style={{ color: "var(--text-pri)" }}>
                        {r.doctor}
                      </h2>
                      <p className="mt-0.5 text-xs" style={{ color: "var(--text-sec)" }}>
                        {r.course}
                      </p>
                    </div>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-1 text-[10px] font-semibold"
                    style={{
                      background: `color-mix(in oklab, ${meta.color} 15%, transparent)`,
                      color: meta.color,
                    }}
                  >
                    {meta.label}
                  </span>
                </div>

                <div
                  className="mt-4 grid grid-cols-3 gap-2 rounded-lg border p-3 text-center text-xs"
                  style={{ borderColor: "var(--border-c)", background: "var(--card-bg2)" }}
                >
                  <Cell label="المختبر" value={r.lab} />
                  <Cell label="التاريخ" value={r.date} />
                  <Cell label="الفترة" value={r.slot} icon={<Clock className="h-3 w-3" />} />
                </div>

                {r.status === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => update(r.id, "approved")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold"
                      style={{ background: "var(--success)", color: "#fff" }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      قبول
                    </button>
                    <button
                      onClick={() => update(r.id, "rejected")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold"
                      style={{ borderColor: "var(--border-c)", color: "var(--danger)" }}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      رفض
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}

function Cell({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px]" style={{ color: "var(--text-sec)" }}>
        {label}
      </div>
      <div
        className="mt-1 flex items-center justify-center gap-1 text-xs font-semibold"
        style={{ color: "var(--text-pri)" }}
      >
        {icon}
        {value}
      </div>
    </div>
  );
}
