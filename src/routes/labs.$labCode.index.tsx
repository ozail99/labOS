import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft, ArrowRight, Printer, Wrench, Plus, Cpu, LayoutGrid, List,
  Monitor, Network, Package, Code2, Ticket, History, MapPin,
} from "lucide-react";
import {
  LABS, TICKETS, LAB_STATUS_LABEL, STATUS_LABEL, PRIORITY_LABEL, TYPE_LABEL,
} from "@/lib/data";
import { getInventory, type Computer } from "@/lib/lab-data";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui/StatusBadge";

export const Route = createFileRoute("/labs/$labCode/")({
  component: LabDetailsPage,
});

const deviceTone: Record<Computer["status"], { dot: string; ar: string; en: string; color: "green" | "red" | "amber" | "gray" }> = {
  online:  { dot: "var(--green-500)", ar: "يعمل",   en: "Online",  color: "green" },
  offline: { dot: "var(--text-4)",    ar: "متوقف",  en: "Offline", color: "gray" },
  issue:   { dot: "var(--red-500)",   ar: "به عطل", en: "Issue",   color: "red" },
};

type TabKey = "computers" | "projectors" | "equipment" | "software" | "tickets" | "history";

function LabDetailsPage() {
  const { labCode } = Route.useParams();
  const { lang, dir } = useI18n();
  const Back = dir === "rtl" ? ArrowRight : ArrowLeft;

  const lab = LABS.find((l) => l.id === labCode) ?? LABS[2];
  const inv = getInventory(labCode);
  const labTickets = TICKETS.filter((t) => t.lab === labCode);

  const [tab, setTab] = useState<TabKey>("computers");

  const tabs: { key: TabKey; ar: string; en: string; count: number; icon: typeof Cpu }[] = [
    { key: "computers",  ar: "أجهزة الحاسوب",  en: "Computers", count: inv.computers.length, icon: Monitor },
    { key: "projectors", ar: "أجهزة العرض",    en: "Projectors", count: inv.projectors.length, icon: Cpu },
    { key: "equipment",  ar: "معدات",          en: "Equipment", count: inv.equipment.length, icon: Network },
    { key: "software",   ar: "البرامج المثبتة", en: "Software",  count: inv.software.length, icon: Code2 },
    { key: "tickets",    ar: "البلاغات",       en: "Tickets",   count: labTickets.length, icon: Ticket },
    { key: "history",    ar: "السجل",          en: "History",   count: inv.history.length, icon: History },
  ];

  return (
    <div>
      {/* Header */}
      <div
        className="flex items-start justify-between gap-4 -mx-6 -mt-6 px-6 py-4 mb-5"
        style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-start gap-3">
          <Link
            to="/labs"
            className="h-9 w-9 grid place-items-center rounded-lg shrink-0 mt-0.5"
            style={{ background: "var(--bg-2)", color: "var(--text-2)" }}
            aria-label="Back"
          >
            <Back size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-[11px] mb-1" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>
              <span>{lab.id}</span>
              {lab.code && <><span>·</span><span>{lab.code}</span></>}
              <span>·</span>
              <span className="flex items-center gap-1"><MapPin size={11} />{lang === "ar" ? `الطابق ${lab.id.charAt(3)}` : `Floor ${lab.id.charAt(3)}`}</span>
            </div>
            <h1 className="text-xl font-bold flex items-center gap-2.5" style={{ color: "var(--text)" }}>
              {lang === "ar" ? lab.nameAr : lab.nameEn}
              <Badge token={LAB_STATUS_LABEL[lab.status]} dot />
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
              {lang === "ar" ? lab.nameEn : lab.nameAr}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ActionButton icon={Printer}>{lang === "ar" ? "طباعة QR" : "Print QR"}</ActionButton>
          <ActionButton icon={Wrench}>{lang === "ar" ? "صيانة" : "Maintenance"}</ActionButton>
          <button
            className="h-9 px-4 rounded-lg text-sm font-semibold flex items-center gap-2 transition-transform hover:-translate-y-px"
            style={{
              background: "linear-gradient(135deg, var(--gold-300), var(--gold-500))",
              color: "#1a1208",
              boxShadow: "0 4px 12px -2px rgba(201,162,60,0.4)",
            }}
          >
            <Plus size={15} strokeWidth={2.5} />
            {lang === "ar" ? "بلاغ جديد" : "New Ticket"}
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        <Kpi label={lang === "ar" ? "السعة" : "Capacity"} value={String(lab.capacity)} />
        <Kpi label={lang === "ar" ? "أجهزة (متصلة/الكل)" : "Devices (online/total)"} value={`${lab.onlineDevices}/${lab.totalDevices ?? lab.capacity}`} />
        <Kpi label={lang === "ar" ? "بلاغات مفتوحة" : "Open Issues"} value={String(lab.openIssues)} tone={lab.openIssues > 0 ? "red" : undefined} />
        <Kpi label={lang === "ar" ? "البرامج المثبتة" : "Software"} value={String(inv.software.length)} />
        <Kpi label={lang === "ar" ? "آخر فحص" : "Last Inspection"} value={lang === "ar" ? "أمس" : "Yesterday"} />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5 border-b overflow-x-auto" style={{ borderColor: "var(--border)" }}>
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="relative px-4 py-2.5 text-sm font-semibold whitespace-nowrap flex items-center gap-2 transition-colors"
              style={{ color: active ? "var(--text)" : "var(--text-3)" }}
            >
              <t.icon size={14} />
              {lang === "ar" ? t.ar : t.en}
              <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--bg-2)", color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>
                {t.count}
              </span>
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t" style={{ background: "linear-gradient(90deg, var(--gold-300), var(--gold-500))" }} />
              )}
            </button>
          );
        })}
      </div>

      {tab === "computers" && <ComputersTab inv={inv} />}
      {tab === "projectors" && <ProjectorsTab inv={inv} />}
      {tab === "equipment" && <EquipmentTab inv={inv} />}
      {tab === "software" && <SoftwareTab inv={inv} />}
      {tab === "tickets" && <TicketsTab tickets={labTickets} />}
      {tab === "history" && <HistoryTab inv={inv} />}
    </div>
  );
}

function ActionButton({ icon: Icon, children }: { icon: typeof Cpu; children: ReactNode }) {
  return (
    <button
      className="h-9 px-3 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-2)" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "var(--surface)")}
    >
      <Icon size={14} />
      {children}
    </button>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: "red" }) {
  return (
    <div className="rounded-xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <div className="text-[11px]" style={{ color: "var(--text-3)" }}>{label}</div>
      <div className="text-2xl font-bold mt-1.5" style={{ color: tone === "red" ? "var(--red-500)" : "var(--text)", fontFamily: "var(--font-mono)" }}>
        {value}
      </div>
    </div>
  );
}

/* ---------- Tabs ---------- */

function ComputersTab({ inv }: { inv: ReturnType<typeof getInventory> }) {
  const { lang } = useI18n();
  const { labCode } = Route.useParams();
  const [view, setView] = useState<"grid" | "table">("grid");

  const summary = useMemo(() => {
    const s = { online: 0, offline: 0, issue: 0 };
    inv.computers.forEach((c) => { s[c.status]++; });
    return s;
  }, [inv]);

  return (
    <>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <SummaryPill color="green" label={lang === "ar" ? "يعمل" : "Online"} count={summary.online} />
          <SummaryPill color="red" label={lang === "ar" ? "به عطل" : "Issue"} count={summary.issue} />
          <SummaryPill color="gray" label={lang === "ar" ? "متوقف" : "Offline"} count={summary.offline} />
        </div>
        <ViewToggle view={view} setView={setView} />
      </div>

      {view === "grid" ? (
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
          {inv.computers.map((c) => {
            const t = deviceTone[c.status];
            return (
              <Link
                key={c.tag}
                to="/labs/$labCode/devices/$deviceTag"
                params={{ labCode, deviceTag: c.tag }}
                className="block rounded-xl p-3 transition-all"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--gold-400)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: t.dot }} />
                    <span className="text-xs font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-mono)" }}>{c.tag}</span>
                  </div>
                  <Cpu size={14} style={{ color: "var(--text-4)" }} />
                </div>
                <div className="text-[11px]" style={{ color: "var(--text-3)" }}>{c.model}</div>
                <div className="text-[10px] mt-2 truncate" style={{ color: c.note ? "var(--red-500)" : "var(--text-3)" }}>
                  {c.note ?? `${lang === "ar" ? "آخر اتصال" : "Last seen"}: ${c.lastSeen}`}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
          <table className="w-full">
            <thead>
              <tr className="text-[11px] uppercase" style={{ color: "var(--text-3)" }}>
                {[lang === "ar" ? "الوسم" : "Tag", lang === "ar" ? "الموديل" : "Model", "CPU", "RAM", "OS", lang === "ar" ? "الحالة" : "Status", lang === "ar" ? "آخر اتصال" : "Last Seen"].map((h, i) => (
                  <th key={i} className="text-start font-medium px-4 py-2.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inv.computers.map((c) => {
                const t = deviceTone[c.status];
                return (
                  <tr key={c.tag} className="border-t cursor-pointer transition-colors hover:bg-[color:var(--surface-2)]" style={{ borderColor: "var(--border)" }}>
                    <td className="px-4 py-2.5 text-xs font-semibold" style={{ color: "var(--text)", fontFamily: "var(--font-mono)" }}>
                      <Link to="/labs/$labCode/devices/$deviceTag" params={{ labCode, deviceTag: c.tag }} className="hover:underline">{c.tag}</Link>
                    </td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "var(--text-2)" }}>{c.model}</td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "var(--text-2)", fontFamily: "var(--font-mono)" }}>{c.cpu}</td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "var(--text-2)", fontFamily: "var(--font-mono)" }}>{c.ram}</td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "var(--text-2)" }}>{c.os}</td>
                    <td className="px-4 py-2.5"><Badge color={t.color} dot>{lang === "ar" ? t.ar : t.en}</Badge></td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>{c.lastSeen}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function ProjectorsTab({ inv }: { inv: ReturnType<typeof getInventory> }) {
  const { lang } = useI18n();
  return (
    <SimpleTable
      headers={[lang === "ar" ? "الوسم" : "Tag", lang === "ar" ? "الموديل" : "Model", lang === "ar" ? "ساعات اللمبة" : "Lamp Hours", lang === "ar" ? "آخر استخدام" : "Last Used", lang === "ar" ? "الحالة" : "Status", lang === "ar" ? "ملاحظة" : "Note"]}
      rows={inv.projectors.map((p) => {
        const t = deviceTone[p.status];
        return [
          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{p.tag}</span>,
          p.model,
          <span style={{ fontFamily: "var(--font-mono)" }}>{p.lampHours}</span>,
          p.lastUsed,
          <Badge color={t.color} dot>{lang === "ar" ? t.ar : t.en}</Badge>,
          <span style={{ color: p.note ? "var(--red-500)" : "var(--text-3)" }}>{p.note ?? "—"}</span>,
        ];
      })}
    />
  );
}

function EquipmentTab({ inv }: { inv: ReturnType<typeof getInventory> }) {
  const { lang } = useI18n();
  return (
    <SimpleTable
      headers={[lang === "ar" ? "الوسم" : "Tag", lang === "ar" ? "النوع" : "Type", lang === "ar" ? "الموديل" : "Model", lang === "ar" ? "الحالة" : "Status", lang === "ar" ? "ملاحظة" : "Note"]}
      rows={inv.equipment.map((e) => {
        const t = deviceTone[e.status];
        return [
          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{e.tag}</span>,
          lang === "ar" ? e.type.ar : e.type.en,
          e.model,
          <Badge color={t.color} dot>{lang === "ar" ? t.ar : t.en}</Badge>,
          <span style={{ color: e.note ? "var(--red-500)" : "var(--text-3)" }}>{e.note ?? "—"}</span>,
        ];
      })}
    />
  );
}

function SoftwareTab({ inv }: { inv: ReturnType<typeof getInventory> }) {
  const { lang } = useI18n();
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
      {inv.software.map((s) => (
        <div key={s.name} className="rounded-xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>{s.name}</div>
              <div className="text-[11px]" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>v{s.version}</div>
            </div>
            <Code2 size={16} style={{ color: "var(--gold-500)" }} />
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
            <span className="text-[11px]" style={{ color: "var(--text-3)" }}>{lang === "ar" ? s.license.ar : s.license.en}</span>
            <span className="text-[11px] font-semibold" style={{ color: "var(--text-2)", fontFamily: "var(--font-mono)" }}>{s.installed}× {lang === "ar" ? "جهاز" : "PCs"}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function TicketsTab({ tickets }: { tickets: typeof TICKETS }) {
  const { lang } = useI18n();
  if (tickets.length === 0) {
    return (
      <div className="rounded-xl p-12 grid place-items-center text-sm" style={{ background: "var(--surface)", border: "1px dashed var(--border-2)", color: "var(--text-3)" }}>
        {lang === "ar" ? "لا توجد بلاغات لهذا المختبر" : "No tickets for this lab"}
      </div>
    );
  }
  return (
    <SimpleTable
      headers={["#", lang === "ar" ? "العنوان" : "Title", lang === "ar" ? "النوع" : "Type", lang === "ar" ? "الأولوية" : "Priority", lang === "ar" ? "الحالة" : "Status", lang === "ar" ? "الفني" : "Tech", lang === "ar" ? "منذ" : "Ago"]}
      rows={tickets.map((t) => [
        <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-3)" }}>{t.id}</span>,
        <span style={{ fontWeight: 500 }}>{lang === "ar" ? t.titleAr : t.titleEn}</span>,
        <Badge token={TYPE_LABEL[t.type]} />,
        <Badge token={PRIORITY_LABEL[t.priority]} />,
        <Badge token={STATUS_LABEL[t.status]} dot />,
        t.techAr,
        <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-3)" }}>{t.time}</span>,
      ])}
    />
  );
}

function HistoryTab({ inv }: { inv: ReturnType<typeof getInventory> }) {
  const { lang } = useI18n();
  return (
    <div className="rounded-xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <ul className="relative space-y-4">
        <span className="absolute top-1 bottom-1 w-px" style={{ background: "var(--border)", insetInlineStart: 11 }} />
        {inv.history.map((e, i) => {
          const tone =
            e.type === "issue" ? "var(--red-500)" :
            e.type === "maint" ? "var(--amber-500)" :
            e.type === "prep"  ? "var(--green-500)" :
            e.type === "software" ? "var(--blue-500)" :
            "var(--text-3)";
          return (
            <li key={i} className="relative flex gap-3">
              <div className="h-6 w-6 shrink-0 rounded-full grid place-items-center z-10" style={{ background: "var(--surface)", border: `1.5px solid ${tone}` }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: tone }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium" style={{ color: "var(--text)" }}>{lang === "ar" ? e.text.ar : e.text.en}</div>
                <div className="text-[11px] mt-0.5" style={{ color: "var(--text-3)" }}>
                  {e.by} · <span style={{ fontFamily: "var(--font-mono)" }}>{e.date}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- shared ---------- */

function SummaryPill({ color, label, count }: { color: "green" | "red" | "gray"; label: string; count: number }) {
  return (
    <div className="flex items-center gap-2 px-3 h-8 rounded-full" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <span className="h-2 w-2 rounded-full" style={{ background: color === "green" ? "var(--green-500)" : color === "red" ? "var(--red-500)" : "var(--text-4)" }} />
      <span className="text-xs font-medium" style={{ color: "var(--text-2)" }}>{label}</span>
      <span className="text-xs font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-mono)" }}>{count}</span>
    </div>
  );
}

function ViewToggle({ view, setView }: { view: "grid" | "table"; setView: (v: "grid" | "table") => void }) {
  return (
    <div className="flex items-center rounded-lg p-0.5" style={{ background: "var(--bg-2)", border: "1px solid var(--border)" }}>
      {[{ v: "grid" as const, Icon: LayoutGrid }, { v: "table" as const, Icon: List }].map(({ v, Icon }) => (
        <button
          key={v}
          onClick={() => setView(v)}
          className="h-7 w-8 grid place-items-center rounded-md transition-colors"
          style={{
            background: view === v ? "var(--surface)" : "transparent",
            color: view === v ? "var(--text)" : "var(--text-3)",
            boxShadow: view === v ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
          }}
        >
          <Icon size={13} />
        </button>
      ))}
    </div>
  );
}

function SimpleTable({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <table className="w-full">
        <thead>
          <tr className="text-[11px] uppercase" style={{ color: "var(--text-3)" }}>
            {headers.map((h, i) => <th key={i} className="text-start font-medium px-4 py-2.5">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t transition-colors hover:bg-[color:var(--surface-2)]" style={{ borderColor: "var(--border)" }}>
              {row.map((cell, j) => <td key={j} className="px-4 py-2.5 text-xs" style={{ color: "var(--text-2)" }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
