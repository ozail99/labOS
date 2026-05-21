// ─────────────────────────────────────────────────────────────────────────────
// portal.tsx — self-contained: Portal + Dashboard (lab-A) merged
// No external imports needed except what's already in lab-B
// ─────────────────────────────────────────────────────────────────────────────
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle, Monitor, ClipboardCheck, UserPlus, Building2, FileText,
  BarChart3, Cpu, Wrench, Users, Search, ArrowRight, GraduationCap, LogOut,
  Moon, Sun, Sparkles, LayoutDashboard, CheckCircle2, Boxes, StickyNote,
  Download, FileBarChart, ChevronRight, ChevronLeft, CalendarDays, X,
  type LucideIcon,
} from "lucide-react";
import {
  createContext, useContext, useEffect, useMemo, useState,
  type ComponentType, type ReactNode,
} from "react";
import { useAuthStore } from "@/stores/auth";
import { initTheme, useThemeStore } from "@/stores/theme";
import { useLabStore } from "@/stores/mock-data";
import { NewIssueDialog } from "@/components/new-issue-dialog";
import { SoftwareRequestDialog } from "@/components/software-request-dialog";

// ══════════════════════════════════════════════════════════════════════════════
// i18n (inlined from lab-A)
// ══════════════════════════════════════════════════════════════════════════════
type Lang = "en" | "ar";

const dict = {
  appName:    { en: "LabOS",                         ar: "ﻻب أو إس" },
  deptShort:  { en: "Computer Engineering Dept.",    ar: "قسم هندسة الكمبيوتر" },
  dashboard:  { en: "Dashboard",                     ar: "لوحة التحكم" },
  labs:       { en: "Labs",                          ar: "المختبرات" },
  tickets:    { en: "Tickets",                       ar: "البلاغات" },
  inventory:  { en: "Inventory",                     ar: "المخزون" },
  activity:   { en: "Activity",                      ar: "النشاط" },
  reports:    { en: "Reports",                       ar: "التقارير" },
  technicians:{ en: "Technicians",                   ar: "الفنيون" },
  settings:   { en: "Settings",                      ar: "الإعدادات" },
  search:     { en: "Search anything…",              ar: "ابحث عن أي شيء…" },
  logout:     { en: "Logout",                        ar: "تسجيل الخروج" },
  userName:   { en: "Mohammed Al-Ahmad",             ar: "محمد الأحمد" },
  userRole:   { en: "Labs Manager",                  ar: "مدير المختبرات" },
  home:       { en: "Home",                          ar: "الرئيسية" },
  welcome:    { en: "Welcome to LabOS",              ar: "مرحباً بك في ﻻب أو إس" },
  dashboardEmpty: { en: "Your dashboard will appear here.", ar: "ستظهر لوحة التحكم الخاصة بك هنا." },
} as const;

type DictKey = keyof typeof dict;
interface I18nCtx { lang: Lang; setLang: (l: Lang) => void; toggle: () => void; t: (key: DictKey) => string; dir: "ltr" | "rtl"; }
const I18nCtx = createContext<I18nCtx | null>(null);

function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return (
    <I18nCtx.Provider value={{ lang, setLang, toggle: () => setLang(lang === "ar" ? "en" : "ar"), t: (k) => dict[k]?.[lang] ?? String(k), dir: lang === "ar" ? "rtl" : "ltr" }}>
      {children}
    </I18nCtx.Provider>
  );
}
function useI18n() {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error("useI18n outside I18nProvider");
  return ctx;
}

// ══════════════════════════════════════════════════════════════════════════════
// LABS data (inlined from lab-A/src/lib/data.ts — minimal subset)
// ══════════════════════════════════════════════════════════════════════════════
const LABS = [
  { id: "CE-101", nameAr: "مختبر شبكات الحاسوب",    nameEn: "Computer Networks Lab" },
  { id: "CE-102", nameAr: "مختبر الذكاء الاصطناعي", nameEn: "AI Lab" },
  { id: "CE-201", nameAr: "مختبر نظم التشغيل",       nameEn: "Operating Systems Lab" },
  { id: "CE-202", nameAr: "مختبر هندسة البرمجيات",   nameEn: "Software Engineering Lab" },
  { id: "CE-203", nameAr: "مختبر قواعد البيانات",    nameEn: "Databases Lab" },
  { id: "CE-301", nameAr: "مختبر التصميم الرقمي",    nameEn: "Digital Design Lab" },
  { id: "CE-302", nameAr: "مختبر الأمن السيبراني",   nameEn: "Cybersecurity Lab" },
  { id: "CE-303", nameAr: "مختبر معالجة الإشارات",   nameEn: "Signals Processing Lab" },
];

// ══════════════════════════════════════════════════════════════════════════════
// HeroBanner (inlined)
// ══════════════════════════════════════════════════════════════════════════════
type StatTone = "green" | "red" | "blue" | "amber";
interface Stat { label: { ar: string; en: string }; value: string; delta: { ar: string; en: string }; tone: StatTone; pulse?: boolean; }
const heroStats: Stat[] = [
  { label: { ar: "مختبر نشط", en: "Active Labs" }, value: "8", delta: { ar: "+2 هذا الفصل", en: "+2 this term" }, tone: "green", pulse: true },
  { label: { ar: "بلاغ مفتوح", en: "Open Tickets" }, value: "7", delta: { ar: "−3 من أمس", en: "−3 since yesterday" }, tone: "red", pulse: true },
  { label: { ar: "فحص اليوم", en: "Today's Checks" }, value: "12", delta: { ar: "4 متبقّي", en: "4 remaining" }, tone: "blue" },
  { label: { ar: "طلب معلّق", en: "Pending Requests" }, value: "4", delta: { ar: "بانتظار قطع", en: "Awaiting parts" }, tone: "amber" },
];
const toneColors: Record<StatTone, { dot: string; text: string; glow: string }> = {
  green: { dot: "#4ED88A", text: "#A6EFC2", glow: "rgba(78,216,138,0.12)" },
  red:   { dot: "#F87171", text: "#FCA5A5", glow: "rgba(248,113,113,0.12)" },
  blue:  { dot: "#60A5FA", text: "#93C5FD", glow: "rgba(96,165,250,0.12)" },
  amber: { dot: "#FBBF24", text: "#FCD34D", glow: "rgba(251,191,36,0.12)" },
};

function HeroBanner() {
  const { lang } = useI18n();
  return (
    <section className="relative overflow-hidden rounded-2xl animate-fade-in" style={{ background: "radial-gradient(circle at 90% 10%, rgba(217,185,90,0.18), transparent 45%), radial-gradient(circle at 10% 95%, rgba(40,100,200,0.22), transparent 50%), linear-gradient(135deg, var(--navy-900), var(--navy-950))", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="grid gap-8 p-8 md:p-10" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-3" style={{ color: "var(--gold-on-dark)" }}>
            {lang === "ar" ? "جامعة الكويت — كلية الهندسة والبترول" : "Kuwait University — College of Engineering & Petroleum"}
          </div>
          <h1 className="text-3xl md:text-[40px] font-bold leading-tight text-white">
            {lang === "ar" ? "قسم هندسة الكمبيوتر" : "Computer Engineering Dept."}{" "}
            <span style={{ color: "var(--gold-on-dark)" }}>{lang === "ar" ? "— المختبرات" : "— Labs"}</span>
          </h1>
          <p className="mt-3 text-sm md:text-[15px] max-w-xl leading-relaxed" style={{ color: "var(--navy-300)" }}>
            {lang === "ar" ? "منصة موحّدة لإدارة المختبرات والمعدات والبلاغات والصيانة في القسم." : "Unified platform to manage labs, equipment, tickets, and maintenance."}
          </p>
          <div className="mt-6 flex items-center gap-3 rounded-xl px-4 h-12 max-w-xl" style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <Search size={16} style={{ color: "var(--navy-300)" }} />
            <input type="text" placeholder={lang === "ar" ? "ابحث عن مختبر، معدة، بلاغ…" : "Search labs, equipment, tickets…"} className="flex-1 bg-transparent text-sm text-white placeholder:text-[color:var(--navy-300)] focus:outline-none" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {heroStats.map((s) => {
            const c = toneColors[s.tone];
            return (
              <div key={s.label.en} className="rounded-xl p-4 flex flex-col gap-2" style={{ background: `linear-gradient(140deg, ${c.glow}, rgba(255,255,255,0.02))`, border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${s.pulse ? (s.tone === "green" ? "pulse-dot-green" : s.tone === "red" ? "pulse-dot-red" : "") : ""}`} style={{ background: c.dot }} />
                  <span className="text-[11px] font-medium" style={{ color: "var(--navy-300)" }}>{s.label[lang]}</span>
                </div>
                <div className="text-[28px] font-bold leading-none text-white" style={{ fontFamily: "var(--font-mono, monospace)" }}>{s.value}</div>
                <div className="text-[11px]" style={{ color: c.text }}>{s.delta[lang]}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// QuickActions (inlined)
// ══════════════════════════════════════════════════════════════════════════════
type Tone = "red" | "green" | "blue" | "amber" | "gold" | "purple" | "gray";
const toneStyles: Record<Tone, { bg: string; fg: string }> = {
  red:    { bg: "rgba(212,58,58,0.10)",   fg: "var(--red-500)" },
  green:  { bg: "rgba(30,158,90,0.10)",   fg: "var(--green-500)" },
  blue:   { bg: "rgba(40,100,200,0.10)",  fg: "var(--blue-500)" },
  amber:  { bg: "rgba(208,139,20,0.12)",  fg: "var(--amber-500)" },
  gold:   { bg: "rgba(201,162,60,0.12)",  fg: "var(--gold-500, #B6892A)" },
  purple: { bg: "rgba(100,67,197,0.10)",  fg: "var(--purple-500)" },
  gray:   { bg: "var(--bg-2)",            fg: "var(--text-2)" },
};

type ModalKey = "report" | "labprep" | "software" | "maint" | "note" | null;
interface QAction { icon: LucideIcon; tone: Tone; modal: ModalKey; title: { ar: string; en: string }; desc: { ar: string; en: string }; }

const qActions: QAction[] = [
  { icon: AlertTriangle, tone: "red",    modal: "report",   title: { ar: "تقديم بلاغ",        en: "Report Issue" },       desc: { ar: "افتح بلاغًا جديدًا",       en: "Open a new ticket" } },
  { icon: ClipboardCheck,tone: "green",  modal: "labprep",  title: { ar: "تجهيز مختبر",        en: "Lab Prep" },           desc: { ar: "إعداد قبل المحاضرة",       en: "Pre-lecture setup" } },
  { icon: Download,       tone: "blue",  modal: "software", title: { ar: "تنصيب برامج",        en: "Software Install" },   desc: { ar: "اطلب تنصيب برنامج",        en: "Request install" } },
  { icon: Wrench,         tone: "amber", modal: "maint",    title: { ar: "صيانة",              en: "Maintenance" },        desc: { ar: "جدولة فحص دوري",           en: "Schedule inspection" } },
  { icon: Boxes,          tone: "gold",  modal: null,       title: { ar: "المخزون",            en: "Inventory" },          desc: { ar: "إدارة القطع والكميات",      en: "Manage parts & stock" } },
  { icon: FileBarChart,   tone: "purple",modal: null,       title: { ar: "تقارير",             en: "Reports" },            desc: { ar: "إحصائيات وأداء",           en: "Stats & performance" } },
  { icon: StickyNote,     tone: "gray",  modal: "note",     title: { ar: "إضافة ملاحظة",       en: "Add Note" },           desc: { ar: "ملاحظة على عنصر",          en: "Note on an item" } },
  { icon: Users,          tone: "gray",  modal: null,       title: { ar: "إدارة المستخدمين",   en: "User Management" },    desc: { ar: "أدوار وصلاحيات",           en: "Roles & access" } },
];

// shared modal UI
const inputStyle: React.CSSProperties = { width: "100%", height: 36, padding: "0 12px", borderRadius: 8, fontSize: 13, background: "var(--surface-2, var(--card-bg))", border: "1px solid var(--border)", color: "var(--text)", outline: "none" };
const textareaStyle: React.CSSProperties = { ...inputStyle, height: "auto", padding: "10px 12px", resize: "vertical" };

function Inp(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} style={inputStyle} onFocus={e => { e.currentTarget.style.borderColor = "var(--gold-400, #C9A23C)"; props.onFocus?.(e); }} onBlur={e => { e.currentTarget.style.borderColor = "var(--border)"; props.onBlur?.(e); }} />;
}
function Sel(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} style={{ ...inputStyle, cursor: "pointer" }} onFocus={e => { e.currentTarget.style.borderColor = "var(--gold-400, #C9A23C)"; props.onFocus?.(e); }} onBlur={e => { e.currentTarget.style.borderColor = "var(--border)"; props.onBlur?.(e); }} />;
}
function Txt(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} style={textareaStyle} onFocus={e => { e.currentTarget.style.borderColor = "var(--gold-400, #C9A23C)"; props.onFocus?.(e); }} onBlur={e => { e.currentTarget.style.borderColor = "var(--border)"; props.onBlur?.(e); }} />;
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div><label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-3)" }}>{label}</label>{children}</div>;
}
function LabOptions({ lang }: { lang: Lang }) {
  return <>{LABS.map(l => <option key={l.id} value={l.id}>{l.id} · {lang === "ar" ? l.nameAr : l.nameEn}</option>)}</>;
}

function QModal({ open, onClose, title, onConfirm, confirmLabel, children }: { open: boolean; onClose: () => void; title: string; onConfirm: () => void; confirmLabel: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" style={{ background: "rgba(15,31,56,0.50)", backdropFilter: "blur(4px)" }} onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full animate-fade-in" style={{ maxWidth: 500, background: "var(--surface, var(--card-bg))", border: "1px solid var(--border)", borderRadius: 16, boxShadow: "0 24px 64px -12px rgba(15,31,56,0.35)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-base font-bold" style={{ color: "var(--text)" }}>{title}</h3>
          <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-lg" style={{ color: "var(--text-3)" }}><X size={16} /></button>
        </div>
        <div className="px-5 py-5 space-y-4">{children}</div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: "var(--border)" }}>
          <button onClick={onClose} className="h-9 px-4 rounded-lg text-sm font-semibold" style={{ background: "var(--bg-2, var(--card-bg))", border: "1px solid var(--border)", color: "var(--text-2)" }}>إلغاء</button>
          <button onClick={() => { onConfirm(); onClose(); }} className="h-9 px-5 rounded-lg text-sm font-bold" style={{ background: "linear-gradient(135deg, #D9B95A, #B6892A)", color: "#1a1208" }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

function QuickActions() {
  const { lang, dir } = useI18n();
  const Chevron = dir === "rtl" ? ChevronLeft : ChevronRight;
  const [open, setOpen] = useState<ModalKey>(null);
  return (
    <>
      <section className="space-y-3 animate-fade-in">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold" style={{ color: "var(--text)" }}>{lang === "ar" ? "إجراءات سريعة" : "Quick Actions"}</h2>
          <span className="text-xs" style={{ color: "var(--text-3)" }}>{lang === "ar" ? "اختصارات الفريق" : "Team shortcuts"}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {qActions.map(({ icon: Icon, tone, modal, title, desc }) => {
            const c = toneStyles[tone];
            return (
              <button key={title.en} onClick={() => modal && setOpen(modal)} className="group relative text-start p-4 rounded-xl transition-all duration-200" style={{ background: "var(--surface, var(--card-bg))", border: "1px solid var(--border)", cursor: modal ? "pointer" : "default" }}
                onMouseEnter={e => { if (!modal) return; e.currentTarget.style.borderColor = "var(--gold-400, #C9A23C)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}>
                {modal && <Chevron size={14} className="absolute top-3 end-3 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--gold-500, #B6892A)" }} />}
                <div className="h-9 w-9 rounded-lg grid place-items-center mb-3" style={{ background: c.bg, color: c.fg }}><Icon size={18} /></div>
                <div className="text-sm font-semibold" style={{ color: "var(--text)" }}>{title[lang]}</div>
                <div className="text-[11px] mt-1" style={{ color: "var(--text-3)" }}>{desc[lang]}</div>
              </button>
            );
          })}
        </div>
      </section>
      {/* Modals */}
      <QModal open={open === "report"} onClose={() => setOpen(null)} title={lang === "ar" ? "تقديم بلاغ جديد" : "Report New Issue"} confirmLabel={lang === "ar" ? "إرسال البلاغ" : "Submit"} onConfirm={() => alert(lang === "ar" ? "تم الإرسال ✓" : "Submitted ✓")}>
        <div className="grid grid-cols-2 gap-4">
          <Field label={lang === "ar" ? "المختبر" : "Lab"}><Sel><option value="">—</option><LabOptions lang={lang} /></Sel></Field>
          <Field label={lang === "ar" ? "الجهاز" : "Device"}><Inp placeholder="PC-201-12" /></Field>
        </div>
        <Field label={lang === "ar" ? "وصف المشكلة" : "Description"}><Txt rows={4} placeholder={lang === "ar" ? "اشرح المشكلة…" : "Describe the issue…"} /></Field>
      </QModal>
      <QModal open={open === "labprep"} onClose={() => setOpen(null)} title={lang === "ar" ? "تجهيز مختبر" : "Lab Prep"} confirmLabel={lang === "ar" ? "تأكيد" : "Confirm"} onConfirm={() => alert("✓")}>
        <Field label={lang === "ar" ? "المختبر" : "Lab"}><Sel><option value="">—</option><LabOptions lang={lang} /></Sel></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={lang === "ar" ? "التاريخ" : "Date"}><Inp type="date" /></Field>
          <Field label={lang === "ar" ? "الوقت" : "Time"}><Inp type="time" defaultValue="08:00" /></Field>
        </div>
      </QModal>
      <QModal open={open === "software"} onClose={() => setOpen(null)} title={lang === "ar" ? "طلب تنصيب برنامج" : "Software Install"} confirmLabel={lang === "ar" ? "إرسال" : "Submit"} onConfirm={() => alert("✓")}>
        <Field label={lang === "ar" ? "المختبر" : "Lab"}><Sel><option value="">—</option><LabOptions lang={lang} /></Sel></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={lang === "ar" ? "اسم البرنامج" : "Software"}><Inp placeholder="MATLAB R2024b" /></Field>
          <Field label={lang === "ar" ? "الإصدار" : "Version"}><Inp placeholder="R2024b" /></Field>
        </div>
      </QModal>
      <QModal open={open === "maint"} onClose={() => setOpen(null)} title={lang === "ar" ? "جدولة صيانة" : "Schedule Maintenance"} confirmLabel={lang === "ar" ? "تأكيد" : "Confirm"} onConfirm={() => alert("✓")}>
        <Field label={lang === "ar" ? "المختبر" : "Lab"}><Sel><option value="">—</option><LabOptions lang={lang} /></Sel></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={lang === "ar" ? "نوع الصيانة" : "Type"}><Sel><option>—</option><option>{lang === "ar" ? "فحص دوري" : "Routine"}</option><option>{lang === "ar" ? "تنظيف" : "Cleaning"}</option></Sel></Field>
          <Field label={lang === "ar" ? "التاريخ" : "Date"}><Inp type="date" /></Field>
        </div>
      </QModal>
      <QModal open={open === "note"} onClose={() => setOpen(null)} title={lang === "ar" ? "إضافة ملاحظة" : "Add Note"} confirmLabel={lang === "ar" ? "حفظ" : "Save"} onConfirm={() => alert("✓")}>
        <Field label={lang === "ar" ? "الملاحظة" : "Note"}><Txt rows={5} placeholder={lang === "ar" ? "اكتب ملاحظتك…" : "Your note…"} /></Field>
      </QModal>
    </>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// RecentTickets (inlined)
// ══════════════════════════════════════════════════════════════════════════════
type Priority = "high" | "med" | "low";
type TicketStatus = "open" | "progress" | "wait";
interface Ticket { id: string; title: { ar: string; en: string }; lab: string; priority: Priority; status: TicketStatus; time: string; }

const tickets: Ticket[] = [
  { id: "TKT-2041", title: { ar: "شاشة لا تعمل في المحطة 12", en: "Monitor down at station 12" }, lab: "Lab 304", priority: "high", status: "open", time: "10m" },
  { id: "TKT-2040", title: { ar: "تنصيب MATLAB R2024", en: "Install MATLAB R2024" }, lab: "Lab 210", priority: "med", status: "progress", time: "32m" },
  { id: "TKT-2039", title: { ar: "تسرّب في تكييف المختبر", en: "AC leak in lab" }, lab: "Lab 118", priority: "high", status: "wait", time: "1h" },
  { id: "TKT-2038", title: { ar: "لوحة مفاتيح بديلة", en: "Replacement keyboard" }, lab: "Lab 304", priority: "low", status: "open", time: "2h" },
  { id: "TKT-2037", title: { ar: "تحديث رخصة Vivado", en: "Vivado license renewal" }, lab: "Lab 412", priority: "med", status: "progress", time: "3h" },
];
const pColor: Record<Priority, { bg: string; fg: string; ar: string; en: string }> = {
  high: { bg: "rgba(212,58,58,0.10)", fg: "var(--red-500, #D43A3A)", ar: "عالي", en: "High" },
  med:  { bg: "rgba(208,139,20,0.12)",fg: "var(--amber-500, #D08B14)", ar: "متوسط", en: "Med" },
  low:  { bg: "var(--bg-2)",          fg: "var(--text-2)", ar: "منخفض", en: "Low" },
};
const sColor: Record<TicketStatus, { bg: string; fg: string; ar: string; en: string }> = {
  open:     { bg: "rgba(40,100,200,0.10)", fg: "var(--blue-500, #2864C8)", ar: "مفتوح", en: "Open" },
  progress: { bg: "rgba(30,158,90,0.10)",  fg: "var(--green-500, #1E9E5A)", ar: "قيد العمل", en: "In Progress" },
  wait:     { bg: "rgba(208,139,20,0.12)", fg: "var(--amber-500, #D08B14)", ar: "بانتظار", en: "Waiting" },
};

function RecentTickets() {
  const { lang } = useI18n();
  return (
    <div className="rounded-2xl animate-fade-in overflow-hidden" style={{ background: "var(--surface, var(--card-bg))", border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>{lang === "ar" ? "أحدث البلاغات" : "Recent Tickets"}</h2>
        <button className="text-xs font-semibold" style={{ color: "var(--gold-500, #B6892A)" }}>{lang === "ar" ? "عرض الكل" : "View all"}</button>
      </div>
      <table className="w-full">
        <thead><tr className="text-[11px] uppercase" style={{ color: "var(--text-3)" }}>
          <th className="text-start font-medium px-5 py-2.5">#</th>
          <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "العنوان" : "Title"}</th>
          <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "المختبر" : "Lab"}</th>
          <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "الأولوية" : "Priority"}</th>
          <th className="text-start font-medium px-3 py-2.5">{lang === "ar" ? "الحالة" : "Status"}</th>
          <th className="text-end font-medium px-5 py-2.5">{lang === "ar" ? "منذ" : "Ago"}</th>
        </tr></thead>
        <tbody>
          {tickets.map(t => {
            const p = pColor[t.priority]; const s = sColor[t.status];
            return (
              <tr key={t.id} className="border-t transition-colors" style={{ borderColor: "var(--border)" }}>
                <td className="px-5 py-3 text-xs" style={{ color: "var(--text-3)", fontFamily: "monospace" }}>{t.id}</td>
                <td className="px-3 py-3 text-sm font-medium" style={{ color: "var(--text)" }}>{t.title[lang]}</td>
                <td className="px-3 py-3 text-xs" style={{ color: "var(--text-2)", fontFamily: "monospace" }}>{t.lab}</td>
                <td className="px-3 py-3"><span className="text-[11px] font-semibold px-2 py-0.5 rounded-md" style={{ background: p.bg, color: p.fg }}>{p[lang]}</span></td>
                <td className="px-3 py-3"><span className="text-[11px] font-semibold px-2 py-0.5 rounded-md" style={{ background: s.bg, color: s.fg }}>{s[lang]}</span></td>
                <td className="px-5 py-3 text-end text-xs" style={{ color: "var(--text-3)", fontFamily: "monospace" }}>{t.time}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TechniciansToday (inlined)
// ══════════════════════════════════════════════════════════════════════════════
type TStatus = "available" | "busy" | "offline" | "break";
const techList = [
  { initials: "خس", name: { ar: "خالد السالم", en: "Khaled Al-Salem" }, role: { ar: "شبكات", en: "Networks" }, status: "available" as TStatus },
  { initials: "نع", name: { ar: "نورة العنزي", en: "Noura Al-Enezi" }, role: { ar: "أنظمة", en: "Systems" }, status: "busy" as TStatus },
  { initials: "أك", name: { ar: "أحمد الكندري", en: "Ahmad Al-Kandari" }, role: { ar: "أجهزة", en: "Hardware" }, status: "available" as TStatus },
  { initials: "فر", name: { ar: "فاطمة الرشيد", en: "Fatima Al-Rashid" }, role: { ar: "برامج", en: "Software" }, status: "break" as TStatus },
  { initials: "يب", name: { ar: "يوسف البلوشي", en: "Yousef Al-Balushi" }, role: { ar: "صيانة", en: "Maintenance" }, status: "busy" as TStatus },
  { initials: "هط", name: { ar: "هدى الطويل", en: "Huda Al-Taweel" }, role: { ar: "أجهزة", en: "Hardware" }, status: "offline" as TStatus },
];
const tsColor: Record<TStatus, { dot: string; bg: string; fg: string; ar: string; en: string }> = {
  available: { dot: "#1E9E5A", bg: "rgba(30,158,90,0.10)",  fg: "var(--green-500, #1E9E5A)", ar: "متاح",    en: "Available" },
  busy:      { dot: "#D43A3A", bg: "rgba(212,58,58,0.10)",  fg: "var(--red-500, #D43A3A)",   ar: "مشغول",   en: "Busy" },
  break:     { dot: "#D08B14", bg: "rgba(208,139,20,0.12)", fg: "var(--amber-500, #D08B14)", ar: "استراحة", en: "Break" },
  offline:   { dot: "#9AA6BD", bg: "var(--bg-2)",           fg: "var(--text-3)",             ar: "خارج",    en: "Offline" },
};

function TechniciansToday() {
  const { lang } = useI18n();
  return (
    <div className="rounded-2xl animate-fade-in p-5" style={{ background: "var(--surface, var(--card-bg))", border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>{lang === "ar" ? "الفنيون اليوم" : "Technicians Today"}</h2>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--text-3)" }}>{lang === "ar" ? "6 من أصل 8" : "6 of 8 on shift"}</p>
        </div>
      </div>
      <ul className="space-y-2">
        {techList.map(t => {
          const s = tsColor[t.status];
          return (
            <li key={t.initials} className="flex items-center gap-3 p-2 rounded-lg">
              <div className="relative">
                <div className="h-9 w-9 rounded-full grid place-items-center text-[11px] font-bold" style={{ background: "var(--bg-2)", color: "var(--text-2)" }}>{t.initials}</div>
                <span className="absolute -bottom-0.5 end-0 h-2.5 w-2.5 rounded-full" style={{ background: s.dot, boxShadow: "0 0 0 2px var(--surface, var(--card-bg))" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>{t.name[lang]}</div>
                <div className="text-[11px]" style={{ color: "var(--text-3)" }}>{t.role[lang]}</div>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ background: s.bg, color: s.fg }}>{s[lang]}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ActivityTimeline (inlined)
// ══════════════════════════════════════════════════════════════════════════════
const actEvents = [
  { icon: CheckCircle2, tone: "var(--green-500, #1E9E5A)", text: { ar: "تم إغلاق بلاغ TKT-2034", en: "Ticket TKT-2034 closed" }, meta: { ar: "بواسطة خالد السالم", en: "by Khaled Al-Salem" }, time: "5m" },
  { icon: AlertTriangle, tone: "var(--red-500, #D43A3A)",  text: { ar: "بلاغ جديد في مختبر 304", en: "New ticket in Lab 304" }, meta: { ar: "أولوية عالية", en: "High priority" }, time: "10m" },
  { icon: Wrench,        tone: "var(--amber-500, #D08B14)", text: { ar: "بدء صيانة دورية لمختبر 210", en: "Routine maintenance — Lab 210" }, meta: { ar: "نورة العنزي", en: "Noura Al-Enezi" }, time: "32m" },
  { icon: Boxes,         tone: "var(--gold-500, #B6892A)", text: { ar: "تحديث المخزون: 24 لوحة مفاتيح", en: "Inventory update: 24 keyboards" }, meta: { ar: "تمت الإضافة", en: "Added to stock" }, time: "1h" },
  { icon: UserPlus,      tone: "var(--blue-500, #2864C8)", text: { ar: "انضم فني جديد للفريق", en: "New technician joined" }, meta: { ar: "مريم العتيبي", en: "Mariam Al-Otaibi" }, time: "2h" },
];

function ActivityTimeline() {
  const { lang } = useI18n();
  return (
    <div className="rounded-2xl animate-fade-in p-5" style={{ background: "var(--surface, var(--card-bg))", border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>{lang === "ar" ? "النشاط الأخير" : "Recent Activity"}</h2>
      </div>
      <ul className="relative space-y-4">
        <span className="absolute top-1 bottom-1 w-px" style={{ background: "var(--border)", insetInlineStart: 15 }} />
        {actEvents.map((e, i) => {
          const Icon = e.icon;
          return (
            <li key={i} className="relative flex gap-3">
              <div className="h-8 w-8 shrink-0 rounded-full grid place-items-center z-10" style={{ background: "var(--surface, var(--card-bg))", border: `1.5px solid ${e.tone}`, color: e.tone }}><Icon size={14} /></div>
              <div className="flex-1 min-w-0 pt-1">
                <div className="text-sm font-medium" style={{ color: "var(--text)" }}>{e.text[lang]}</div>
                <div className="text-[11px] mt-0.5" style={{ color: "var(--text-3)" }}>{e.meta[lang]} · <span style={{ fontFamily: "monospace" }}>{e.time}</span></div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// UpcomingMaintenance (inlined)
// ══════════════════════════════════════════════════════════════════════════════
const maintItems = [
  { date: { day: "08", month: { ar: "مايو", en: "May" } }, title: { ar: "فحص دوري للخوادم", en: "Server routine check" }, lab: "Lab 412", type: { ar: "صيانة", en: "Maintenance" }, tone: "green" as const },
  { date: { day: "11", month: { ar: "مايو", en: "May" } }, title: { ar: "تحديث Windows للمحطات", en: "Windows update" }, lab: "Lab 304", type: { ar: "تحديث", en: "Update" }, tone: "blue" as const },
  { date: { day: "14", month: { ar: "مايو", en: "May" } }, title: { ar: "استبدال مكيّف الهواء", en: "Replace AC unit" }, lab: "Lab 118", type: { ar: "إصلاح", en: "Repair" }, tone: "amber" as const },
  { date: { day: "20", month: { ar: "مايو", en: "May" } }, title: { ar: "معايرة أجهزة القياس", en: "Calibrate instruments" }, lab: "Lab 210", type: { ar: "معايرة", en: "Calibration" }, tone: "green" as const },
];
const maintTone: Record<"green"|"blue"|"amber", { bg: string; fg: string }> = {
  green: { bg: "rgba(30,158,90,0.10)",  fg: "var(--green-500, #1E9E5A)" },
  amber: { bg: "rgba(208,139,20,0.12)", fg: "var(--amber-500, #D08B14)" },
  blue:  { bg: "rgba(40,100,200,0.10)", fg: "var(--blue-500, #2864C8)" },
};

function UpcomingMaintenance() {
  const { lang } = useI18n();
  return (
    <div className="rounded-2xl animate-fade-in p-5" style={{ background: "var(--surface, var(--card-bg))", border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} style={{ color: "var(--gold-500, #B6892A)" }} />
          <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>{lang === "ar" ? "الصيانة القادمة" : "Upcoming Maintenance"}</h2>
        </div>
      </div>
      <ul className="space-y-2.5">
        {maintItems.map((it, i) => {
          const c = maintTone[it.tone];
          return (
            <li key={i} className="flex items-center gap-3 p-2.5 rounded-lg">
              <div className="h-12 w-12 rounded-lg grid place-items-center shrink-0" style={{ background: "var(--bg-2)", border: "1px solid var(--border)" }}>
                <div className="text-sm font-bold leading-none" style={{ color: "var(--text)", fontFamily: "monospace" }}>{it.date.day}</div>
                <div className="text-[9px] mt-0.5" style={{ color: "var(--text-3)" }}>{it.date.month[lang]}</div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>{it.title[lang]}</div>
                <div className="text-[11px]" style={{ color: "var(--text-3)", fontFamily: "monospace" }}>{it.lab}</div>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ background: c.bg, color: c.fg }}>{it.type[lang]}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Portal route data
// ══════════════════════════════════════════════════════════════════════════════
interface ServiceCard { n: number; title: string; desc: string; color: string; icon: ComponentType<{ className?: string }>; to?: string; modal?: "issue" | "software"; }
const CARDS: ServiceCard[] = [
  { n: 1,  title: "إبلاغ عن عطل",             desc: "أجهزة — بروجكتر — شبكة",          color: "#E05252", icon: AlertTriangle,  modal: "issue" },
  { n: 2,  title: "طلب برنامج",               desc: "تنزيل وتثبيت التطبيقات",          color: "#5B8FD4", icon: Monitor,        modal: "software" },
  { n: 3,  title: "تسجيل فحص يومي",           desc: "فحص المختبر وتوثيق حالته",        color: "#52A878", icon: ClipboardCheck, to: "/dashboard" },
  { n: 4,  title: "طلبات الدكاتره والمهندسين", desc: "طلب من عضو هيئة التدريس",         color: "#A878D4", icon: UserPlus,       to: "/requests" },
  { n: 5,  title: "حالة المختبرات",            desc: "عرض جاهزية جميع المختبرات",       color: "#C8A96E", icon: Building2,      modal: "issue" },
  { n: 6,  title: "إضافة ملاحظة",             desc: "توثيق ملاحظة فنية أو إجراء",      color: "#5DCAA5", icon: FileText,       to: "/notes" },
  { n: 7,  title: "التقارير الأسبوعية",        desc: "تقارير الفحص والبلاغات",          color: "#E05252", icon: BarChart3,      to: "/reports" },
  { n: 8,  title: "جرد الأجهزة",              desc: "قائمة PC — بروجكتر — كيت",        color: "#5B8FD4", icon: Cpu,            to: "/labs" },
  { n: 9,  title: "الصيانة الدورية",           desc: "جدول الصيانة الوقائية",           color: "#C8A96E", icon: Wrench,         to: "/dashboard" },
  { n: 10, title: "إدارة المستخدمين",          desc: "الفنيين والدكاترة والصلاحيات",    color: "#A878D4", icon: Users,          to: "/settings" },
];

function useCounter(target: number, duration = 1200) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = performance.now(); let raf = 0;
    const tick = (now: number) => { const p = Math.min(1, (now - start) / duration); setV(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

function StatPill({ value, label, color }: { value: number; label: string; color: string }) {
  const v = useCounter(value);
  return (
    <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur-sm">
      <span className="font-latin text-2xl font-bold tabular-nums" style={{ color }}>{v}</span>
      <span className="text-xs font-medium text-white/85">{label}</span>
      <span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Route
// ══════════════════════════════════════════════════════════════════════════════
export const Route = createFileRoute("/portal")({
  head: () => ({ meta: [{ title: "بوابة الخدمات — LabOS" }] }),
  component: PortalHome,
});

function PortalHome() {
  const { user, signOut } = useAuthStore();
  const { theme, toggle } = useThemeStore();
  const navigate = useNavigate();
  const metrics = useLabStore((s) => s.metrics);
  const [q, setQ] = useState("");
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => { initTheme(); }, []);

  const filtered = useMemo(() => {
    const term = q.trim();
    return term ? CARDS.filter(c => c.title.includes(term) || c.desc.includes(term)) : CARDS;
  }, [q]);

  const HERO = "#0D2248";

  return (
    <div dir="rtl" className="min-h-screen" style={{ background: "var(--page-bg)", color: "var(--text-pri)" }}>

      {/* ── Topbar ── */}
      <header className="relative z-20 flex h-14 items-center justify-between px-6" style={{ background: HERO, color: "#fff" }}>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: "rgba(200,169,110,0.18)", color: "#C8A96E" }}>
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold">LabOS</div>
            <div className="font-latin text-[10px] text-white/60">Computer Engineering Labs</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate({ to: "/dashboard" })} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {user?.email?.split("@")[0] ?? "المستخدم"} — في مختبرات
          </button>
          <button onClick={toggle} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/10">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={signOut} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10">
            <LogOut className="h-3.5 w-3.5" /> خروج
          </button>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pb-24 pt-10" style={{ background: HERO, color: "#fff" }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #C8A96E 0, transparent 40%), radial-gradient(circle at 80% 60%, #5B8FD4 0, transparent 45%)" }} />
        <div className="relative mx-auto w-full max-w-6xl px-6">
          <div className="flex items-center justify-end text-xs">
            <div className="text-end">
              <div className="font-latin text-sm font-bold">Kuwait University</div>
              <div className="text-[10px] text-white/60"><span className="font-latin">College of Engineering &amp; Petroleum</span></div>
            </div>
          </div>
          <div className="mt-10 text-center">
            <p className="font-latin text-[11px] font-semibold tracking-[0.2em] text-[#C8A96E]">COMPUTER ENGINEERING DEPARTMENT — LABS MANAGEMENT</p>
            <h1 className="mt-3 text-4xl font-bold md:text-5xl">المختبرات</h1>
          </div>
          <div className="mx-auto mt-8 max-w-2xl">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
              <Search className="h-4 w-4 text-white/50" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن خدمة... مثال: عطل، برنامج، فحص" className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none" />
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <StatPill value={metrics.labs} label="مختبر نشط" color="#C8A96E" />
            <StatPill value={metrics.openIssues} label="بلاغ مفتوح" color="#E05252" />
            <StatPill value={metrics.todayChecks} label="فحص اليوم" color="#52A878" />
            <StatPill value={metrics.requests} label="طلب معلّق" color="#5B8FD4" />
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10">
              <ArrowRight className="h-3.5 w-3.5" /> لوحة التحكم
            </Link>
            <button onClick={() => setShowDashboard(p => !p)} className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A96E]/40 bg-[#C8A96E]/10 px-4 py-1.5 text-xs font-medium text-[#C8A96E] hover:bg-[#C8A96E]/20 transition-colors">
              <LayoutDashboard className="h-3.5 w-3.5" />
              {showDashboard ? "إخفاء لوحة التحكم" : "عرض لوحة التحكم"}
            </button>
          </div>
        </div>
        <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute -bottom-px left-0 h-16 w-full">
          <path d="M0,80 C360,0 1080,0 1440,80 L1440,80 L0,80 Z" fill="var(--page-bg)" />
        </svg>
      </section>

      {/* ── Service Cards ── */}
      <main className="mx-auto -mt-6 w-full max-w-[1100px] px-6 pb-16">
        <div className="mb-6 flex items-center justify-center gap-2 text-sm" style={{ color: "var(--text-sec)" }}>
          <span className="h-px w-8" style={{ background: "var(--border-c)" }} />
          <span>الخدمات المتاحة — {filtered.length} خدمة</span>
          <span className="h-px w-8" style={{ background: "var(--border-c)" }} />
        </div>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {filtered.map(c => {
            const inner = (
              <div className="group relative h-full overflow-hidden rounded-2xl border bg-[var(--card-bg)] p-5 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl" style={{ borderColor: "var(--border-c)" }}>
                <span className="absolute inset-x-0 top-0 h-[2px] origin-center scale-x-0 transition-transform duration-300 group-hover:scale-x-100" style={{ background: c.color }} />
                <span className="font-latin absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold" style={{ color: c.color, background: `color-mix(in oklab, ${c.color} 14%, transparent)` }}>{c.n}</span>
                <div className="mx-auto flex h-[68px] w-[68px] items-center justify-center rounded-full" style={{ background: `color-mix(in oklab, ${c.color} 12%, transparent)`, color: c.color }}>
                  <c.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-sm font-bold" style={{ color: "var(--text-pri)" }}>{c.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed" style={{ color: "var(--text-sec)" }}>{c.desc}</p>
              </div>
            );
            if (c.modal === "issue")    return <NewIssueDialog key={c.n} trigger={<button className="text-start">{inner}</button>} />;
            if (c.modal === "software") return <SoftwareRequestDialog key={c.n} trigger={<button className="text-start">{inner}</button>} />;
            return <Link key={c.n} to={c.to!} className="block">{inner}</Link>;
          })}
        </div>
        {filtered.length === 0 && <div className="mt-10 text-center text-sm" style={{ color: "var(--text-sec)" }}>لا توجد نتائج مطابقة</div>}

        {/* Quick access */}
        <div className="mt-12 rounded-2xl border bg-[var(--card-bg)] p-5" style={{ borderColor: "var(--border-c)" }}>
          <div className="mb-4 flex items-center justify-center gap-2 text-xs font-semibold" style={{ color: "var(--text-sec)" }}>
            <Sparkles className="h-3.5 w-3.5" style={{ color: "#C8A96E" }} /> وصول سريع
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <NewIssueDialog trigger={<button className="rounded-full border px-4 py-1.5 text-xs font-semibold hover:brightness-110" style={{ borderColor: "#E0525266", color: "#E05252", background: "#E0525214" }}>+ بلاغ عطل جديد</button>} />
            <SoftwareRequestDialog trigger={<button className="rounded-full border px-4 py-1.5 text-xs font-semibold hover:brightness-110" style={{ borderColor: "#5B8FD466", color: "#5B8FD4", background: "#5B8FD414" }}>+ طلب برنامج</button>} />
            <Link to="/reports" className="rounded-full border px-4 py-1.5 text-xs font-semibold hover:brightness-110" style={{ borderColor: "#C8A96E66", color: "#C8A96E", background: "#C8A96E14" }}>تقرير اليوم</Link>
            <Link to="/labs"    className="rounded-full border px-4 py-1.5 text-xs font-semibold hover:brightness-110" style={{ borderColor: "#52A87866", color: "#52A878", background: "#52A87814" }}>حالة المختبرات</Link>
            <Link to="/issues"  className="rounded-full border px-4 py-1.5 text-xs font-semibold hover:brightness-110" style={{ borderColor: "#A878D466", color: "#A878D4", background: "#A878D414" }}>آخر البلاغات</Link>
          </div>
        </div>

        {/* ── Dashboard section (lab-A) ── */}
        {showDashboard && (
          <I18nProvider>
            <section className="mt-12">
              <div className="mb-6 flex items-center gap-3" style={{ color: "var(--text-sec)" }}>
                <span className="h-px flex-1" style={{ background: "var(--border-c)" }} />
                <div className="flex items-center gap-2">
                  <LayoutDashboard className="h-4 w-4" style={{ color: "#C8A96E" }} />
                  <span className="text-sm font-semibold" style={{ color: "var(--text-pri)" }}>لوحة التحكم</span>
                </div>
                <span className="h-px flex-1" style={{ background: "var(--border-c)" }} />
              </div>
              <div className="space-y-6">
                <HeroBanner />
                <QuickActions />
                <div className="grid gap-5" style={{ gridTemplateColumns: "2fr 1fr" }}>
                  <RecentTickets />
                  <TechniciansToday />
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                  <ActivityTimeline />
                  <UpcomingMaintenance />
                </div>
              </div>
            </section>
          </I18nProvider>
        )}

        <p className="mt-10 text-center text-[11px]" style={{ color: "var(--text-sec)" }}>LabOS — قسم هندسة الكمبيوتر · جامعة الكويت · 2026</p>
      </main>
    </div>
  );
}
