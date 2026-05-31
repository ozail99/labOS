import { createFileRoute } from "@tanstack/react-router";
import { FileText, Calendar, User } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const Route = createFileRoute("/notes")({
  head: () => ({
    meta: [
      { title: "الملاحظات — LabOS" },
      { name: "description", content: "ملاحظات الفنيين على المختبرات والأجهزة." },
    ],
  }),
  component: NotesPage,
});

interface Note {
  id: string;
  lab: string;
  author: string;
  date: string;
  title: string;
  body: string;
}

const NOTES: Note[] = [
  {
    id: "n1",
    lab: "LAB-01",
    author: "أحمد العنزي",
    date: "اليوم",
    title: "فحص يومي مكتمل",
    body: "تم فحص جميع الأجهزة، الجهاز رقم 14 يحتاج لتنظيف المروحة قريباً.",
  },
  {
    id: "n2",
    lab: "LAB-03",
    author: "أحمد العنزي",
    date: "أمس",
    title: "استبدال لمبة البروجكتر",
    body: "تم استبدال لمبة بروجكتر القاعة، عدد ساعات التشغيل المتبقي تقريباً 1800 ساعة.",
  },
  {
    id: "n3",
    lab: "LAB-07",
    author: "محمد الكندري",
    date: "قبل يومين",
    title: "تحديث برمجيات الشبكة",
    body: "تم تحديث firmware السويتشات وضبط VLAN لقاعة المشاريع.",
  },
  {
    id: "n4",
    lab: "LAB-12",
    author: "سالم الرشيدي",
    date: "قبل 3 أيام",
    title: "تنصيب أدوات تطوير",
    body: "تم تنصيب Visual Studio 2022 و Node.js 20 على جميع أجهزة المختبر.",
  },
];

function NotesPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
            الملاحظات
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
            ملاحظات الفنيين على الأجهزة والمختبرات.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {NOTES.map((note) => (
            <article
              key={note.id}
              className="overflow-hidden rounded-xl border p-5"
              style={{
                background: "var(--card-bg)",
                borderColor: "var(--border-c)",
                borderTop: "2px solid var(--accent-c)",
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: "var(--accent-dim)", color: "var(--accent-c)" }}
                >
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-latin tabular rounded px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        background: "var(--card-bg2)",
                        color: "var(--text-pri)",
                        border: "1px solid var(--border-c)",
                      }}
                    >
                      {note.lab}
                    </span>
                    <h2 className="truncate text-sm font-bold" style={{ color: "var(--text-pri)" }}>
                      {note.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-sec)" }}>
                    {note.body}
                  </p>
                  <div
                    className="mt-3 flex items-center gap-4 border-t pt-3 text-[11px]"
                    style={{ borderColor: "var(--border-c)", color: "var(--text-sec)" }}
                  >
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {note.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {note.date}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
