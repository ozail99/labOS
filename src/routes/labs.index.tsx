import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LayoutGrid, List, Plus, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { LABS, LAB_STATUS_LABEL, type Lab, type LabStatus } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui/StatusBadge";

export const Route = createFileRoute("/labs/")({
  component: LabsPage,
});

type Filter = "all" | LabStatus;

const filters: { key: Filter; ar: string; en: string }[] = [
  { key: "all",       ar: "الكل",         en: "All" },
  { key: "open",      ar: "مفتوح",        en: "Open" },
  { key: "attention", ar: "بحاجة متابعة", en: "Needs Attention" },
  { key: "issue",     ar: "يوجد عطل",     en: "Has Issue" },
  { key: "maint",     ar: "صيانة",        en: "Maintenance" },
];

function PageHeader({
  view, setView, count, onAdd,
}: { view: "grid" | "table"; setView: (v: "grid" | "table") => void; count: number; onAdd: () => void }) {
  const { lang } = useI18n();
  return (
    <div
      className="flex items-center justify-between -mx-6 -mt-6 px-6 py-4 mb-5"
      style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}
    >
      <div>
        <h1 className="text-xl font-bold" style={{ color: "var(--text)" }}>
          {lang === "ar" ? "المختبرات" : "Labs"}
        </h1>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
          {lang === "ar" ? `${count} مختبر في مبنى K4` : `${count} labs in Building K4`}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-lg p-0.5" style={{ background: "var(--bg-2)", border: "1px solid var(--border)" }}>
          {[
            { v: "grid" as const, Icon: LayoutGrid },
            { v: "table" as const, Icon: List },
          ].map(({ v, Icon }) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className="h-8 w-9 grid place-items-center rounded-md transition-colors"
              style={{
                background: view === v ? "var(--surface)" : "transparent",
                color: view === v ? "var(--text)" : "var(--text-3)",
                boxShadow: view === v ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
              }}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
        <button
          onClick={onAdd}
          className="h-9 px-4 rounded-lg text-sm font-semibold flex items-center gap-2 transition-transform hover:-translate-y-px"
          style={{
            background: "linear-gradient(135deg, var(--gold-300), var(--gold-500))",
            color: "#1a1208",
            boxShadow: "0 4px 12px -2px rgba(201,162,60,0.4)",
          }}
        >
          <Plus size={15} strokeWidth={2.5} />
          {lang === "ar" ? "إضافة مختبر" : "Add Lab"}
        </button>
      </div>
    </div>
  );
}

function LabCard({ lab }: { lab: Lab }) {
  const { lang, dir } = useI18n();
  const Chevron = dir === "rtl" ? ChevronLeft : ChevronRight;
  const tech = lab.techAr;
  return (
    <Link
      to="/labs/$labCode"
      params={{ labCode: lab.id }}
      className="group block rounded-xl p-4 transition-all"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--gold-400)";
        e.currentTarget.style.boxShadow = "0 8px 20px -10px rgba(201,162,60,0.35)";
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="text-[11px] mb-1" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>
            {lab.id}{lab.code ? ` · ${lab.code}` : ""}
          </div>
          <div className="text-[15px] font-bold leading-tight" style={{ color: "var(--text)" }}>
            {lang === "ar" ? lab.nameAr : lab.nameEn}
          </div>
          <div className="text-[11px] mt-0.5" style={{ color: "var(--text-3)" }}>
            {lang === "ar" ? lab.nameEn : lab.nameAr}
          </div>
        </div>
        <Badge token={LAB_STATUS_LABEL[lab.status]} dot />
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="rounded-lg p-2.5" style={{ background: "var(--surface-2)" }}>
          <div className="text-[10px] mb-1" style={{ color: "var(--text-3)" }}>
            {lang === "ar" ? "أجهزة تعمل" : "Devices Up"}
          </div>
          <div className="text-base font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-mono)" }}>
            {lab.onlineDevices}<span className="text-xs font-normal" style={{ color: "var(--text-3)" }}>/{lab.totalDevices ?? lab.capacity}</span>
          </div>
        </div>
        <div className="rounded-lg p-2.5" style={{ background: "var(--surface-2)" }}>
          <div className="text-[10px] mb-1" style={{ color: "var(--text-3)" }}>
            {lang === "ar" ? "بلاغات مفتوحة" : "Open Issues"}
          </div>
          <div className="text-base font-bold" style={{ color: lab.openIssues > 0 ? "var(--red-500)" : "var(--text)", fontFamily: "var(--font-mono)" }}>
            {lab.openIssues}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-7 w-7 rounded-full grid place-items-center text-[10px] font-bold shrink-0" style={{ background: "var(--bg-2)", color: "var(--text-2)" }}>
            {tech.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold truncate" style={{ color: "var(--text)" }}>{tech}</div>
            <div className="text-[10px] flex items-center gap-1" style={{ color: "var(--text-3)" }}>
              <MapPin size={10} />
              {lang === "ar" ? `الطابق ${lab.id.charAt(3)}` : `Floor ${lab.id.charAt(3)}`}
            </div>
          </div>
        </div>
        <Chevron size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--gold-500)" }} />
      </div>
    </Link>
  );
}

function LabsTable({ labs }: { labs: Lab[] }) {
  const { lang, dir } = useI18n();
  const Chevron = dir === "rtl" ? ChevronLeft : ChevronRight;
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <table className="w-full">
        <thead>
          <tr className="text-[11px] uppercase" style={{ color: "var(--text-3)" }}>
            <th className="text-start font-medium px-4 py-2.5">#</th>
            <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "المختبر" : "Lab"}</th>
            <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "الحالة" : "Status"}</th>
            <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "السعة" : "Capacity"}</th>
            <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "أجهزة" : "Devices"}</th>
            <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "بلاغات" : "Issues"}</th>
            <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "الفني" : "Tech"}</th>
            <th className="px-4 py-2.5"></th>
          </tr>
        </thead>
        <tbody>
          {labs.map((l) => (
            <tr key={l.id} className="border-t group transition-colors hover:bg-[color:var(--surface-2)]" style={{ borderColor: "var(--border)" }}>
              <td className="px-4 py-3 text-xs" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>{l.id}</td>
              <td className="px-3 py-3">
                <Link to="/labs/$labCode" params={{ labCode: l.id }} className="text-sm font-semibold hover:underline" style={{ color: "var(--text)" }}>
                  {lang === "ar" ? l.nameAr : l.nameEn}
                </Link>
                {l.code && <div className="text-[10px]" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>{l.code}</div>}
              </td>
              <td className="px-3 py-3"><Badge token={LAB_STATUS_LABEL[l.status]} dot /></td>
              <td className="px-3 py-3 text-xs" style={{ color: "var(--text-2)", fontFamily: "var(--font-mono)" }}>{l.capacity}</td>
              <td className="px-3 py-3 text-xs" style={{ color: "var(--text-2)", fontFamily: "var(--font-mono)" }}>{l.onlineDevices}/{l.totalDevices ?? l.capacity}</td>
              <td className="px-3 py-3 text-xs font-bold" style={{ color: l.openIssues > 0 ? "var(--red-500)" : "var(--text-3)", fontFamily: "var(--font-mono)" }}>{l.openIssues}</td>
              <td className="px-3 py-3 text-xs" style={{ color: "var(--text-2)" }}>{l.techAr}</td>
              <td className="px-4 py-3 text-end">
                <Link to="/labs/$labCode" params={{ labCode: l.id }}>
                  <Chevron size={16} style={{ color: "var(--text-4)" }} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LabsPage() {
  const { lang } = useI18n();
  const [view, setView] = useState<"grid" | "table">("grid");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = LABS.filter((l) => filter === "all" || l.status === filter);

  return (
    <div>
      <PageHeader view={view} setView={setView} count={LABS.length} onAdd={() => alert(lang === "ar" ? "قريبًا" : "Coming soon")} />

      <div className="flex flex-wrap items-center gap-2 mb-5">
        {filters.map((f) => {
          const active = filter === f.key;
          const count = f.key === "all" ? LABS.length : LABS.filter((l) => l.status === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className="h-8 px-3 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5"
              style={{
                background: active ? "var(--navy-950)" : "var(--surface)",
                color: active ? "var(--gold-on-dark)" : "var(--text-2)",
                border: `1px solid ${active ? "var(--navy-950)" : "var(--border)"}`,
              }}
            >
              {lang === "ar" ? f.ar : f.en}
              <span className="text-[10px]" style={{ opacity: 0.7, fontFamily: "var(--font-mono)" }}>{count}</span>
            </button>
          );
        })}
      </div>

      {view === "grid" ? (
        <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {filtered.map((lab) => <LabCard key={lab.id} lab={lab} />)}
        </div>
      ) : (
        <LabsTable labs={filtered} />
      )}
    </div>
  );
}
