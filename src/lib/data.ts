// Kuwait University — Computer Engineering Dept. seed data

export type LabStatus = "open" | "attention" | "issue" | "maint";

export interface Lab {
  id: string;
  code?: string;
  nameAr: string;
  nameEn: string;
  status: LabStatus;
  capacity: number;
  onlineDevices: number;
  totalDevices?: number;
  openIssues: number;
  techAr: string;
}

export const LABS: Lab[] = [
  {
    id: "CE-101",
    code: "كي 4-119",
    nameAr: "مختبر شبكات الحاسوب",
    nameEn: "Computer Networks Lab",
    status: "open",
    capacity: 24,
    onlineDevices: 22,
    totalDevices: 24,
    openIssues: 1,
    techAr: "أحمد علي",
  },
  {
    id: "CE-102",
    code: "كي 4-122",
    nameAr: "مختبر الذكاء الاصطناعي",
    nameEn: "AI Lab",
    status: "open",
    capacity: 30,
    onlineDevices: 30,
    totalDevices: 30,
    openIssues: 0,
    techAr: "خالد المطيري",
  },
  {
    id: "CE-201",
    code: "كي 4-211",
    nameAr: "مختبر نظم التشغيل",
    nameEn: "Operating Systems Lab",
    status: "attention",
    capacity: 28,
    onlineDevices: 25,
    totalDevices: 28,
    openIssues: 3,
    techAr: "سارة الفهد",
  },
  {
    id: "CE-202",
    nameAr: "مختبر هندسة البرمجيات",
    nameEn: "Software Engineering Lab",
    status: "open",
    capacity: 32,
    onlineDevices: 32,
    totalDevices: 32,
    openIssues: 0,
    techAr: "يوسف الرشيد",
  },
  {
    id: "CE-203",
    nameAr: "مختبر قواعد البيانات",
    nameEn: "Databases Lab",
    status: "open",
    capacity: 26,
    onlineDevices: 24,
    totalDevices: 26,
    openIssues: 1,
    techAr: "فاطمة العنزي",
  },
  {
    id: "CE-301",
    nameAr: "مختبر التصميم الرقمي",
    nameEn: "Digital Design Lab",
    status: "issue",
    capacity: 24,
    onlineDevices: 20,
    totalDevices: 24,
    openIssues: 2,
    techAr: "عبدالله العتيبي",
  },
  {
    id: "CE-302",
    nameAr: "مختبر الأمن السيبراني",
    nameEn: "Cybersecurity Lab",
    status: "open",
    capacity: 20,
    onlineDevices: 20,
    totalDevices: 20,
    openIssues: 0,
    techAr: "نوف الصباح",
  },
  {
    id: "CE-303",
    nameAr: "مختبر معالجة الإشارات",
    nameEn: "Signals Processing Lab",
    status: "maint",
    capacity: 22,
    onlineDevices: 0,
    totalDevices: 22,
    openIssues: 0,
    techAr: "محمد العنزي",
  },
];

export type TechStatus = "online" | "busy" | "offline";

export interface Technician {
  nameAr: string;
  nameEn: string;
  labId: string;
  status: TechStatus;
}

export const TECHNICIANS: Technician[] = [
  { nameAr: "علي الصقر", nameEn: "Ali alsaqer", labId: "CE-101", status: "busy" },
  { nameAr: "دانه سعود", nameEn: "Dana Saud", labId: "CE-102", status: "online" },
  { nameAr: "هنادي الرشيدي", nameEn: "Handi Al-Rashid", labId: "CE-201", status: "busy" },
  { nameAr: "محمد عطية", nameEn: "Mohammed Al-Atiyya", labId: "CE-202", status: "busy" },
  { nameAr: "ارماندو", nameEn: "Armando", labId: "CE-203", status: "online" },
  { nameAr: "اسماء المطيري", nameEn: "Asma Al-Mutairi", labId: "CE-301", status: "online" },
];

export type TicketType = "issue" | "maint" | "prep" | "software";
export type TicketStatus = "new" | "assigned" | "in_progress" | "done";
export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketSource = "email" | "phone" | "doctor" | "internal";

export interface Ticket {
  id: string;
  titleAr: string;
  titleEn: string;
  type: TicketType;
  status: TicketStatus;
  priority: TicketPriority;
  source: TicketSource;
  lab: string;
  device?: string;
  reporterAr: string;
  techAr: string;
  time: string;
}

export const TICKETS: Ticket[] = [
  {
    id: "T-2831",
    titleAr: "شاشة لا تعمل في المحطة 12",
    titleEn: "Monitor down at station 12",
    type: "issue",
    status: "in_progress",
    priority: "high",
    source: "phone",
    lab: "CE-101",
    device: "PC-12",
    reporterAr: "د. منى الخالدي",
    techAr: "أحمد علي",
    time: "10د",
  },
  {
    id: "T-2832",
    titleAr: "تركيب MATLAB R2024",
    titleEn: "Install MATLAB R2024",
    type: "software",
    status: "assigned",
    priority: "medium",
    source: "doctor",
    lab: "CE-102",
    device: "—",
    reporterAr: "د. عبدالعزيز السالم",
    techAr: "خالد المطيري",
    time: "32د",
  },
  {
    id: "T-2833",
    titleAr: "تجهيز المختبر لمحاضرة الساعة 10",
    titleEn: "Prep lab for 10AM lecture",
    type: "prep",
    status: "done",
    priority: "high",
    source: "doctor",
    lab: "CE-201",
    device: "—",
    reporterAr: "د. سارة العجمي",
    techAr: "سارة الفهد",
    time: "1س",
  },
  {
    id: "T-2834",
    titleAr: "صيانة دورية لأجهزة الشبكة",
    titleEn: "Routine network gear maintenance",
    type: "maint",
    status: "new",
    priority: "low",
    source: "internal",
    lab: "CE-101",
    device: "Switch-A",
    reporterAr: "النظام",
    techAr: "أحمد علي",
    time: "1س",
  },
  {
    id: "T-2835",
    titleAr: "لوحة مفاتيح بديلة للمحطة 5",
    titleEn: "Replacement keyboard for st. 5",
    type: "issue",
    status: "assigned",
    priority: "low",
    source: "phone",
    lab: "CE-203",
    device: "PC-05",
    reporterAr: "م. خالد الفضلي",
    techAr: "فاطمة العنزي",
    time: "2س",
  },
  {
    id: "T-2836",
    titleAr: "تحديث رخصة Vivado للسنة الجديدة",
    titleEn: "Renew Vivado license",
    type: "software",
    status: "in_progress",
    priority: "medium",
    source: "email",
    lab: "CE-301",
    device: "—",
    reporterAr: "د. هدى الكندري",
    techAr: "عبدالله العتيبي",
    time: "3س",
  },
  {
    id: "T-2837",
    titleAr: "تسرّب في تكييف المختبر",
    titleEn: "AC leak in lab",
    type: "issue",
    status: "new",
    priority: "urgent",
    source: "phone",
    lab: "CE-301",
    device: "—",
    reporterAr: "أمن المبنى",
    techAr: "عبدالله العتيبي",
    time: "3س",
  },
  {
    id: "T-2838",
    titleAr: "تجهيز معمل لاختبار قصير",
    titleEn: "Prep lab for quiz",
    type: "prep",
    status: "assigned",
    priority: "medium",
    source: "doctor",
    lab: "CE-202",
    device: "—",
    reporterAr: "د. أحمد البلوشي",
    techAr: "يوسف الرشيد",
    time: "4س",
  },
  {
    id: "T-2839",
    titleAr: "إعادة تهيئة موجّه الشبكة",
    titleEn: "Reset network router",
    type: "maint",
    status: "done",
    priority: "low",
    source: "internal",
    lab: "CE-302",
    device: "Router-2",
    reporterAr: "النظام",
    techAr: "نوف الصباح",
    time: "5س",
  },
  {
    id: "T-2840",
    titleAr: "تحديث ويندوز لكافة المحطات",
    titleEn: "Windows update — all stations",
    type: "software",
    status: "in_progress",
    priority: "medium",
    source: "internal",
    lab: "CE-303",
    device: "—",
    reporterAr: "النظام",
    techAr: "محمد العنزي",
    time: "6س",
  },
  {
    id: "T-2841",
    titleAr: "حاسوب PC-201-12 لا يعمل",
    titleEn: "PC-201-12 not working",
    type: "issue",
    status: "new",
    priority: "high",
    source: "phone",
    lab: "CE-201",
    device: "PC-201-12",
    reporterAr: "د. محمد الكندري",
    techAr: "سارة الفهد",
    time: "8:42 ص",
  },
];

export type TokenColor = "gray" | "blue" | "green" | "amber" | "red" | "purple";

export interface Token {
  ar: string;
  en: string;
  color: TokenColor;
}

export const STATUS_LABEL: Record<TicketStatus, Token> = {
  new: { ar: "جديد", en: "New", color: "blue" },
  assigned: { ar: "مُسند", en: "Assigned", color: "purple" },
  in_progress: { ar: "قيد التنفيذ", en: "In Progress", color: "amber" },
  done: { ar: "مُنجز", en: "Done", color: "green" },
};

export const PRIORITY_LABEL: Record<TicketPriority, Token> = {
  low: { ar: "منخفض", en: "Low", color: "gray" },
  medium: { ar: "متوسط", en: "Medium", color: "blue" },
  high: { ar: "عالٍ", en: "High", color: "amber" },
  urgent: { ar: "عاجل", en: "Urgent", color: "red" },
};

export const TYPE_LABEL: Record<TicketType, Token> = {
  issue: { ar: "بلاغ عطل", en: "Issue", color: "red" },
  maint: { ar: "صيانة", en: "Maintenance", color: "amber" },
  prep: { ar: "تجهيز مختبر", en: "Lab Prep", color: "green" },
  software: { ar: "تركيب برنامج", en: "Software", color: "blue" },
};

export const LAB_STATUS_LABEL: Record<LabStatus, Token> = {
  open: { ar: "متاح", en: "Open", color: "green" },
  attention: { ar: "يحتاج متابعة", en: "Attention", color: "amber" },
  issue: { ar: "به عطل", en: "Issue", color: "red" },
  maint: { ar: "صيانة", en: "Maintenance", color: "purple" },
};

export const TECH_STATUS_LABEL: Record<TechStatus, Token> = {
  online: { ar: "متاح", en: "Online", color: "green" },
  busy: { ar: "مشغول", en: "Busy", color: "red" },
  offline: { ar: "خارج", en: "Offline", color: "gray" },
};

// Color tokens — map design system tokens to bg/fg pairs for badges
export const TOKEN_COLORS: Record<TokenColor, { bg: string; fg: string }> = {
  gray: { bg: "var(--bg-2)", fg: "var(--text-2)" },
  blue: { bg: "rgba(40,100,200,0.10)", fg: "var(--blue-500)" },
  green: { bg: "rgba(30,158,90,0.10)", fg: "var(--green-500)" },
  amber: { bg: "rgba(208,139,20,0.12)", fg: "var(--amber-500)" },
  red: { bg: "rgba(212,58,58,0.10)", fg: "var(--red-500)" },
  purple: { bg: "rgba(100,67,197,0.10)", fg: "var(--purple-500)" },
};
