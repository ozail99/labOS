// Lab inventory & detail seed data — keyed by lab id
import type { TicketStatus, TicketPriority, TicketType } from "./data";

export type DeviceStatus = "online" | "offline" | "issue";

export interface Computer {
  tag: string;
  model: string;
  cpu: string;
  ram: string;
  os: string;
  status: DeviceStatus;
  lastSeen: string;
  note?: string;
}

export interface Projector {
  tag: string;
  model: string;
  lampHours: number;
  lastUsed: string;
  status: DeviceStatus;
  note?: string;
}

export interface Equipment {
  tag: string;
  type: { ar: string; en: string };
  model: string;
  status: DeviceStatus;
  note?: string;
}

export interface Software {
  name: string;
  version: string;
  license: { ar: string; en: string };
  installed: number;
}

export interface HistoryEvent {
  date: string;
  type: TicketType | "note";
  text: { ar: string; en: string };
  by: string;
}

function makeComputers(count: number, prefix: string): Computer[] {
  const arr: Computer[] = [];
  for (let i = 1; i <= count; i++) {
    const num = i.toString().padStart(2, "0");
    let status: DeviceStatus = "online";
    let note: string | undefined;
    if (i === 7) { status = "issue"; note = "شاشة لا تستجيب"; }
    if (i === 14) { status = "offline"; note = "في الصيانة"; }
    if (i === 22) { status = "issue"; note = "بطء في الإقلاع"; }
    arr.push({
      tag: `${prefix}-${num}`,
      model: "HP EliteDesk 800 G9",
      cpu: "i7-12700",
      ram: "16GB",
      os: "Windows 11 Pro",
      status,
      lastSeen: status === "online" ? `${(i % 5) + 1}د` : status === "offline" ? "—" : `${(i % 8) + 1}س`,
      note,
    });
  }
  return arr;
}

export interface LabInventory {
  computers: Computer[];
  projectors: Projector[];
  equipment: Equipment[];
  software: Software[];
  history: HistoryEvent[];
}

export const LAB_INVENTORY: Record<string, LabInventory> = {
  "CE-201": {
    computers: makeComputers(28, "PC"),
    projectors: [
      { tag: "PRJ-01", model: "Epson EB-2250U", lampHours: 1240, lastUsed: "اليوم", status: "online" },
      { tag: "PRJ-02", model: "Epson EB-2250U", lampHours: 2100, lastUsed: "أمس",   status: "issue", note: "اللمبة قاربت على النفاد" },
    ],
    equipment: [
      { tag: "SW-01",  type: { ar: "موجّه شبكة", en: "Network Switch" }, model: "Cisco Catalyst 2960", status: "online" },
      { tag: "AP-01",  type: { ar: "نقطة وصول", en: "Access Point" },   model: "Aruba AP-505",        status: "online" },
      { tag: "AP-02",  type: { ar: "نقطة وصول", en: "Access Point" },   model: "Aruba AP-505",        status: "online" },
      { tag: "PRT-01", type: { ar: "طابعة",      en: "Printer" },        model: "HP LaserJet Pro M404", status: "offline", note: "تنتظر استبدال الحبر" },
    ],
    software: [
      { name: "MATLAB",              version: "R2024b",  license: { ar: "حرم جامعي", en: "Campus" },   installed: 28 },
      { name: "Visual Studio",       version: "2022",    license: { ar: "حرم جامعي", en: "Campus" },   installed: 28 },
      { name: "Cisco Packet Tracer", version: "8.2",     license: { ar: "مجاني",     en: "Free" },     installed: 28 },
      { name: "Wireshark",           version: "4.2",     license: { ar: "مفتوح المصدر", en: "Open Source" }, installed: 28 },
      { name: "VirtualBox",          version: "7.0",     license: { ar: "مفتوح المصدر", en: "Open Source" }, installed: 28 },
      { name: "Ubuntu (VM)",         version: "22.04",   license: { ar: "مفتوح المصدر", en: "Open Source" }, installed: 24 },
      { name: "IntelliJ IDEA",       version: "2024.1",  license: { ar: "تعليمي",    en: "Educational" }, installed: 28 },
    ],
    history: [
      { date: "اليوم 09:42",    type: "issue",    text: { ar: "بلاغ T-2841: مروحة الخادم", en: "T-2841: Server fan loud" },        by: "م. علي القلاف" },
      { date: "اليوم 08:10",    type: "prep",     text: { ar: "تجهيز للمحاضرة الساعة 10",  en: "Prep for 10AM lecture" },           by: "سارة الفهد" },
      { date: "أمس 16:30",      type: "maint",    text: { ar: "تنظيف وفحص أجهزة العرض",    en: "Projector cleaning & check" },      by: "سارة الفهد" },
      { date: "أمس 11:05",      type: "software", text: { ar: "تحديث Wireshark إلى 4.2",   en: "Wireshark updated to 4.2" },        by: "النظام" },
      { date: "قبل يومين",      type: "issue",    text: { ar: "تم إغلاق بلاغ T-2818",       en: "T-2818 closed" },                   by: "سارة الفهد" },
      { date: "قبل 4 أيام",     type: "note",     text: { ar: "إضافة 4 لوحات مفاتيح للمخزن", en: "Added 4 keyboards to stock" },     by: "سارة الفهد" },
    ],
  },
};

// Default fallback inventory for labs without explicit data
export function getInventory(labId: string): LabInventory {
  return LAB_INVENTORY[labId] ?? LAB_INVENTORY["CE-201"];
}

// Filter tickets for a given lab
export type { TicketStatus, TicketPriority, TicketType };
