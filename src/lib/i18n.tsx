import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

const dict = {
  appName: { en: "LabOS", ar: "ﻻب أو إس" },
  deptShort: { en: "Computer Engineering Dept.", ar: "قسم هندسة الكمبيوتر" },
  dashboard: { en: "Dashboard", ar: "لوحة التحكم" },
  labs: { en: "Labs", ar: "المختبرات" },
  tickets: { en: "Tickets", ar: "البلاغات" },
  inventory: { en: "Inventory", ar: "المخزون" },
  activity: { en: "Activity", ar: "النشاط" },
  reports: { en: "Reports", ar: "التقارير" },
  technicians: { en: "Technicians", ar: "الفنيون" },
  settings: { en: "Settings", ar: "الإعدادات" },
  search: { en: "Search anything…", ar: "ابحث عن أي شيء…" },
  logout: { en: "Logout", ar: "تسجيل الخروج" },
  userName: { en: "Mohammed Al-Ahmad", ar: "محمد الأحمد" },
  userRole: { en: "Labs Manager", ar: "مدير المختبرات" },
  home: { en: "Home", ar: "الرئيسية" },
  welcome: { en: "Welcome to LabOS", ar: "مرحباً بك في ﻻب أو إس" },
  dashboardEmpty: {
    en: "Your dashboard will appear here.",
    ar: "ستظهر لوحة التحكم الخاصة بك هنا.",
  },
} as const;

export type DictKey = keyof typeof dict;

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (key: DictKey) => string;
  dir: "ltr" | "rtl";
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");

  useEffect(() => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang]);

  const value: I18nCtx = {
    lang,
    setLang,
    toggle: () => setLang(lang === "ar" ? "en" : "ar"),
    t: (key) => dict[key]?.[lang] ?? String(key),
    dir: lang === "ar" ? "rtl" : "ltr",
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
