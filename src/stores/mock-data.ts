import { create } from "zustand";

export interface Tech {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Issue {
  id: string;
  lab: string;
  device: string;
  text: string;
  priority: "high" | "med" | "low";
  time: string;
  status: "open" | "claimed" | "done";
  assignee?: Tech | null;
  kind?: "issue" | "software";
}

export interface AppNotification {
  id: string;
  title: string;
  subtitle: string;
  tone: "danger" | "warn" | "info" | "success";
  unread: boolean;
  time: string;
}

export const TECHS: Tech[] = [
  { id: "u1", name: "م. علي الصقر", initials: "عص", color: "var(--info)" },
  { id: "u2", name: "م. دانة سعود", initials: "دس", color: "var(--purple)" },
  { id: "u3", name: "م. محمد عطية", initials: "مع", color: "var(--teal)" },
  { id: "u4", name: "م. هنادي الرشيدي", initials: "هر", color: "var(--accent-c)" },
  { id: "u5", name: "م. ارماندو", initials: "ار", color: "var(--danger)" },
];

export const CURRENT_USER: Tech = {
  id: "me",
  name: "م. علي الصقر",
  initials: "عص",
  color: "var(--accent-c)",
};

interface State {
  issues: Issue[];
  notifications: AppNotification[];
  inspections: { tech: Tech; pct: number }[];
  metrics: { labs: number; openIssues: number; todayChecks: number; requests: number };
  claim: (id: string, user: Tech) => void;
  markAllRead: () => void;
  addIssue: (issue: Omit<Issue, "id" | "time" | "status">) => void;
}

export const useLabStore = create<State>((set) => ({
  metrics: { labs: 34, openIssues: 7, todayChecks: 12, requests: 4 },
  inspections: [
    { tech: TECHS[0], pct: 78 },
    { tech: TECHS[1], pct: 45 },
    { tech: TECHS[2], pct: 92 },
    { tech: TECHS[3], pct: 30 },
    { tech: TECHS[4], pct: 60 },
  ],
  issues: [
    {
      id: "i1",
      lab: "CPE-201",
      device: "PC-14",
      text: "الجهاز لا يقلع — شاشة سوداء بعد البوست",
      priority: "high",
      time: "قبل 8 د",
      status: "open",
    },
    {
      id: "i2",
      lab: "CPE-305",
      device: "Oscilloscope-3",
      text: "خلل في معايرة القناة الثانية",
      priority: "med",
      time: "قبل 22 د",
      status: "open",
    },
    {
      id: "i3",
      lab: "CPE-410",
      device: "Switch-A",
      text: "تقطّع في المنفذ 7",
      priority: "high",
      time: "قبل 35 د",
      status: "claimed",
      assignee: TECHS[2],
    },
    {
      id: "i4",
      lab: "CPE-450",
      device: "GPU-Server",
      text: "مروحة تصدر صوتاً عالياً",
      priority: "low",
      time: "قبل ساعة",
      status: "open",
    },
    {
      id: "i5",
      lab: "CPE-201",
      device: "Projector",
      text: "تم استبدال اللمبة",
      priority: "med",
      time: "قبل ساعتين",
      status: "done",
      assignee: TECHS[0],
    },
  ],
  notifications: [
    {
      id: "n1",
      title: "بلاغ عاجل في CPE-201",
      subtitle: "PC-14 لا يقلع — أولوية عالية",
      tone: "danger",
      unread: true,
      time: "قبل 8 د",
    },
    {
      id: "n2",
      title: "طلب جديد من د. منى",
      subtitle: "حجز CPE-410 يوم الأحد",
      tone: "info",
      unread: true,
      time: "قبل 25 د",
    },
    {
      id: "n3",
      title: "اكتمال فحص CPE-305",
      subtitle: "بواسطة خالد المطيري",
      tone: "success",
      unread: true,
      time: "قبل ساعة",
    },
    {
      id: "n4",
      title: "تنبيه صيانة دورية",
      subtitle: "موعد معايرة أجهزة CPE-450",
      tone: "warn",
      unread: false,
      time: "اليوم",
    },
    {
      id: "n5",
      title: "تحديث برامج",
      subtitle: "تثبيت تحديثات النظام في CPE-201",
      tone: "info",
      unread: false,
      time: "أمس",
    },
  ],
  claim: (id, user) =>
    set((s) => ({
      issues: s.issues.map((i) =>
        i.id === id && i.status === "open" ? { ...i, status: "claimed", assignee: user } : i,
      ),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, unread: false })),
    })),
  addIssue: (issue) =>
    set((s) => ({
      issues: [
        {
          ...issue,
          id: `i${Date.now()}`,
          time: "الآن",
          status: "open",
        },
        ...s.issues,
      ],
      metrics: { ...s.metrics, openIssues: s.metrics.openIssues + 1 },
    })),
}));
