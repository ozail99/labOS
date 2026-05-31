import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft, ArrowRight, Wrench, Pencil, AlertTriangle, Printer,
  UserCircle2, MapPin,
} from "lucide-react";
import { LABS, TICKETS, STATUS_LABEL, PRIORITY_LABEL, TYPE_LABEL } from "@/lib/data";
import { getInventory } from "@/lib/lab-data";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui/StatusBadge";

export const Route = createFileRoute("/labs/$labCode/devices/$deviceTag")({
  component: DeviceDetailsPage,
});

const deviceTone = {
  online:  { color: "green" as const, ar: "يعمل",  en: "Online" },
  offline: { color: "gray" as const,  ar: "متوقف", en: "Offline" },
  issue:   { color: "red" as const,   ar: "به عطل", en: "Issue" },
};

// Deterministic 21×21 grid from the tag string — purely visual, not a real QR
function qrGrid(seed: string): boolean[][] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const grid: boolean[][] = [];
  for (let y = 0; y < 21; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < 21; x++) {
      h = (h * 1664525 + 1013904223) >>> 0;
      row.push((h & 0xff) > 120);
    }
    grid.push(row);
  }
  // Force three 7×7 finder patterns
  const finder = (oy: number, ox: number) => {
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      const onBorder = y === 0 || y === 6 || x === 0 || x === 6;
      const innerBox = y >= 2 && y <= 4 && x >= 2 && x <= 4;
      grid[oy + y][ox + x] = onBorder || innerBox;
    }
  };
  finder(0, 0); finder(0, 14); finder(14, 0);
  return grid;
}

function DeviceDetailsPage() {
  const { labCode, deviceTag } = Route.useParams();
  const { lang, dir } = useI18n();
  const Back = dir === "rtl" ? ArrowRight : ArrowLeft;

  const lab = LABS.find((l) => l.id === labCode) ?? LABS[2];
  const inv = getInventory(labCode);
  const device =
    inv.computers.find((c) => c.tag === deviceTag) ??
    inv.computers.find((c) => c.tag === "PC-12") ??
    inv.computers[0];

  const fullTag = `${labCode}-${device.tag}`;
  const tone = deviceTone[device.status];

  // Synthetic but deterministic identifiers based on tag
  const num = device.tag.replace(/\D/g, "").padStart(2, "0");
  const specs: { label: { ar: string; en: string }; value: string; mono?: boolean }[] = [
    { label: { ar: "المعالج", en: "CPU" },             value: "Intel Core i7-13700",       mono: true },
    { label: { ar: "الذاكرة", en: "RAM" },             value: "16 GB DDR5",                mono: true },
    { label: { ar: "نظام التشغيل", en: "OS" },         value: "Windows 11 Pro 24H1" },
    { label: { ar: "الموديل", en: "Model" },           value: "HP EliteDesk 800 G9" },
    { label: { ar: "الرقم التسلسلي", en: "Serial" },   value: `SGH3KW${1200 + Number(num)}`, mono: true },
    { label: { ar: "تاريخ التركيب", en: "Installed" }, value: "2024-09-12", mono: true },
    { label: { ar: "عنوان MAC", en: "MAC Address" },   value: `A4:BB:6D:1F:22:${num.toString().padStart(2, "0")}E`.slice(0, 17), mono: true },
    { label: { ar: "عنوان IP", en: "IP Address" },     value: `10.4.201.${Number(num) || 12}`, mono: true },
  ];

  const relatedTickets = TICKETS.filter((t) => t.lab === labCode && (t.device === device.tag || t.device === `PC-${num}`));

  const history: { date: string; tone: string; ar: string; en: string }[] = [
    { date: lang === "ar" ? "اليوم 8:50 ص" : "Today 8:50 AM", tone: "var(--red-500)",   ar: "توقف الجهاز — تم رفع البلاغ T-2841", en: "Device down — ticket T-2841 filed" },
    { date: lang === "ar" ? "قبل أسبوع" : "1 week ago",       tone: "var(--green-500)", ar: "فحص دوري Q1 — تنظيف المروحة",        en: "Q1 routine check — fan cleaning" },
    { date: lang === "ar" ? "قبل شهر" : "1 month ago",        tone: "var(--blue-500)",  ar: "تحديث نظام التشغيل 23H2 → 24H1",      en: "OS update 23H2 → 24H1" },
    { date: lang === "ar" ? "قبل شهرين" : "2 months ago",     tone: "var(--amber-500)", ar: "استبدال SSD — Samsung 512GB",         en: "SSD replaced — Samsung 512GB" },
    { date: "2024-09-12",                                     tone: "var(--gold-500)",  ar: "تركيب الجهاز في مختبر CE-201",         en: "Device installed in lab CE-201" },
  ];

  const grid = qrGrid(fullTag);

  return (
    <div>
      {/* Header */}
      <div
        className="flex items-start justify-between gap-4 -mx-6 -mt-6 px-6 py-4 mb-5 flex-wrap"
        style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-start gap-3">
          <Link
            to="/labs/$labCode"
            params={{ labCode }}
            className="h-9 w-9 grid place-items-center rounded-lg shrink-0 mt-0.5"
            style={{ background: "var(--bg-2)", color: "var(--text-2)" }}
            aria-label="Back"
          >
            <Back size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-1.5 text-[11px] mb-1" style={{ color: "var(--text-3)" }}>
              <Link to="/labs" className="hover:underline">{lang === "ar" ? "المختبرات" : "Labs"}</Link>
              <span>/</span>
              <Link to="/labs/$labCode" params={{ labCode }} className="hover:underline" style={{ fontFamily: "var(--font-mono)" }}>{lab.id}</Link>
              <span>/</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>{lang === "ar" ? "أجهزة" : "Devices"}</span>
            </div>
            <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: "var(--text)", fontFamily: "var(--font-mono)" }}>
              {fullTag}
              <Badge color={tone.color} dot size="md">{lang === "ar" ? tone.ar : tone.en}</Badge>
            </h1>
            <p className="text-xs mt-1 flex items-center gap-2" style={{ color: "var(--text-3)" }}>
              <MapPin size={11} />
              {lang === "ar" ? lab.nameAr : lab.nameEn} · {device.model}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ActionBtn icon={Wrench}>{lang === "ar" ? "صيانة" : "Maintenance"}</ActionBtn>
          <ActionBtn icon={Pencil}>{lang === "ar" ? "تعديل" : "Edit"}</ActionBtn>
          <button
            className="h-9 px-4 rounded-lg text-sm font-semibold flex items-center gap-2 transition-transform hover:-translate-y-px"
            style={{
              background: "linear-gradient(135deg, var(--gold-300), var(--gold-500))",
              color: "#1a1208",
              boxShadow: "0 4px 12px -2px rgba(201,162,60,0.4)",
            }}
          >
            <AlertTriangle size={15} strokeWidth={2.5} />
            {lang === "ar" ? "تقديم بلاغ" : "Report Issue"}
          </button>
        </div>
      </div>

      {/* Two columns */}
      <div className="grid gap-5" style={{ gridTemplateColumns: "minmax(0,1fr) 320px" }}>
        {/* LEFT */}
        <div className="space-y-5 min-w-0">
          {/* Specs */}
          <Card title={lang === "ar" ? "المواصفات" : "Specifications"}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4">
              {specs.map((s) => (
                <div key={s.label.en}>
                  <div className="text-[11px] mb-1" style={{ color: "var(--text-3)" }}>
                    {lang === "ar" ? s.label.ar : s.label.en}
                  </div>
                  <div
                    className="text-sm font-semibold"
                    style={{ color: "var(--text)", fontFamily: s.mono ? "var(--font-mono)" : undefined }}
                  >
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Related tickets */}
          <Card title={lang === "ar" ? "البلاغات المرتبطة" : "Related Tickets"} count={relatedTickets.length}>
            {relatedTickets.length === 0 ? (
              <div className="py-8 text-center text-sm" style={{ color: "var(--text-3)" }}>
                {lang === "ar" ? "لا توجد بلاغات لهذا الجهاز" : "No tickets for this device"}
              </div>
            ) : (
              <table className="w-full -mx-1">
                <thead>
                  <tr className="text-[11px] uppercase" style={{ color: "var(--text-3)" }}>
                    {["#", lang === "ar" ? "العنوان" : "Title", lang === "ar" ? "النوع" : "Type", lang === "ar" ? "الأولوية" : "Priority", lang === "ar" ? "الحالة" : "Status", lang === "ar" ? "منذ" : "Ago"].map((h, i) => (
                      <th key={i} className="text-start font-medium px-2 py-2">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {relatedTickets.map((t) => (
                    <tr key={t.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                      <td className="px-2 py-2.5 text-xs" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>{t.id}</td>
                      <td className="px-2 py-2.5 text-sm font-medium" style={{ color: "var(--text)" }}>{lang === "ar" ? t.titleAr : t.titleEn}</td>
                      <td className="px-2 py-2.5"><Badge token={TYPE_LABEL[t.type]} /></td>
                      <td className="px-2 py-2.5"><Badge token={PRIORITY_LABEL[t.priority]} /></td>
                      <td className="px-2 py-2.5"><Badge token={STATUS_LABEL[t.status]} dot /></td>
                      <td className="px-2 py-2.5 text-xs" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>{t.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          {/* History */}
          <Card title={lang === "ar" ? "سجل الصيانة" : "Maintenance History"}>
            <ul className="relative space-y-4">
              <span className="absolute top-1 bottom-1 w-px" style={{ background: "var(--border)", insetInlineStart: 11 }} />
              {history.map((e, i) => (
                <li key={i} className="relative flex gap-3">
                  <div className="h-6 w-6 shrink-0 rounded-full grid place-items-center z-10" style={{ background: "var(--surface)", border: `1.5px solid ${e.tone}` }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: e.tone }} />
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="text-sm font-medium" style={{ color: "var(--text)" }}>{lang === "ar" ? e.ar : e.en}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>{e.date}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          {/* QR */}
          <Card title={lang === "ar" ? "وسم QR" : "QR Tag"}>
            <div className="flex flex-col items-center text-center">
              <div className="p-3 rounded-lg" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                <svg width="168" height="168" viewBox="0 0 21 21" shapeRendering="crispEdges" aria-label="QR code">
                  <rect width="21" height="21" fill="#fff" />
                  {grid.map((row, y) =>
                    row.map((on, x) => on ? <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" fill="#0F1F38" /> : null)
                  )}
                </svg>
              </div>
              <div className="mt-3 text-sm font-bold" style={{ color: "var(--text)", fontFamily: "var(--font-mono)" }}>{fullTag}</div>
              <p className="text-[11px] mt-1" style={{ color: "var(--text-3)" }}>
                {lang === "ar" ? "امسح للوصول إلى صفحة الجهاز" : "Scan to open device page"}
              </p>
              <button
                className="mt-3 w-full h-9 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: "var(--navy-950)", color: "var(--gold-on-dark)" }}
              >
                <Printer size={14} />
                {lang === "ar" ? "طباعة الملصق" : "Print Label"}
              </button>
            </div>
          </Card>

          {/* Assigned */}
          <Card title={lang === "ar" ? "مُسند إلى" : "Assigned To"}>
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full grid place-items-center text-sm font-bold shrink-0" style={{ background: "linear-gradient(135deg, var(--gold-300), var(--gold-500))", color: "#1a1208" }}>
                سف
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>
                  {lang === "ar" ? "سارة الفهد" : "Sara Al-Fahad"}
                </div>
                <div className="text-[11px] flex items-center gap-1" style={{ color: "var(--text-3)" }}>
                  <UserCircle2 size={11} />
                  {lang === "ar" ? "فنية مختبر — CE-201" : "Lab Technician — CE-201"}
                </div>
              </div>
            </div>
            <button
              className="mt-3 w-full h-9 rounded-lg text-sm font-semibold"
              style={{ background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border)" }}
            >
              {lang === "ar" ? "إعادة الإسناد" : "Reassign"}
            </button>
          </Card>

          {/* Quick note */}
          <QuickNoteCard />
        </div>
      </div>
    </div>
  );
}

function QuickNoteCard() {
  const { lang } = useI18n();
  const [note, setNote] = useState("");
  return (
    <Card title={lang === "ar" ? "ملاحظة سريعة" : "Quick Note"}>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={4}
        placeholder={lang === "ar" ? "اكتب ملاحظة عن الجهاز…" : "Write a note about this device…"}
        className="w-full p-3 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[color:var(--gold-400)]/30"
        style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)" }}
      />
      <button
        disabled={!note.trim()}
        className="mt-3 w-full h-9 rounded-lg text-sm font-semibold transition-opacity disabled:opacity-50"
        style={{ background: "var(--navy-950)", color: "var(--gold-on-dark)" }}
      >
        {lang === "ar" ? "إضافة ملاحظة" : "Add Note"}
      </button>
    </Card>
  );
}

function ActionBtn({ icon: Icon, children }: { icon: typeof Wrench; children: ReactNode }) {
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

function Card({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <section className="rounded-xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold" style={{ color: "var(--text)" }}>{title}</h2>
        {typeof count === "number" && (
          <span className="text-[11px] px-1.5 py-0.5 rounded" style={{ background: "var(--bg-2)", color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>
            {count}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}