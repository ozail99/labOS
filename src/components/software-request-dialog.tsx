import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { useLabStore } from "@/stores/mock-data";

const LABS = ["LAB-01", "LAB-03", "LAB-07", "LAB-12", "LAB-15", "LAB-19"];
type Urgency = "high" | "med" | "low";

export function SoftwareRequestDialog({ trigger }: { trigger: ReactNode }) {
  const addIssue = useLabStore((s) => s.addIssue);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [lab, setLab] = useState("LAB-01");
  const [notes, setNotes] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("med");

  const reset = () => {
    setName("");
    setVersion("");
    setLab("LAB-01");
    setNotes("");
    setUrgency("med");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("الرجاء إدخال اسم البرنامج");
      return;
    }
    const device = version.trim() ? `${name.trim()} ${version.trim()}` : name.trim();
    const text = notes.trim()
      ? `طلب برنامج: ${name.trim()} — ${notes.trim()}`
      : `طلب تثبيت برنامج: ${name.trim()}`;
    addIssue({ lab, device, text, priority: urgency, kind: "software" });
    toast.success(`تم إرسال طلب تثبيت ${name.trim()}`);
    setOpen(false);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent dir="rtl" className="max-h-[90vh] w-[95vw] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>طلب برنامج</DialogTitle>
          <DialogDescription>اطلب تثبيت أو تحديث برنامج في أحد المختبرات</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="اسم البرنامج *">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: MATLAB R2024b"
              maxLength={100}
              className="w-full rounded-md border bg-[var(--input-bg)] px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-c)", color: "var(--text-pri)" }}
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="الإصدار">
              <input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="اختياري"
                maxLength={50}
                className="w-full rounded-md border bg-[var(--input-bg)] px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-c)", color: "var(--text-pri)" }}
              />
            </Field>
            <Field label="المختبر">
              <select
                value={lab}
                onChange={(e) => setLab(e.target.value)}
                className="w-full rounded-md border bg-[var(--input-bg)] px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-c)", color: "var(--text-pri)" }}
              >
                {LABS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="ملاحظات">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="تفاصيل إضافية، رخصة، متطلبات خاصة..."
              className="w-full resize-y rounded-md border bg-[var(--input-bg)] px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-c)", color: "var(--text-pri)" }}
            />
          </Field>
          <Field label="الأولوية">
            <div className="flex gap-2">
              {(["high", "med", "low"] as const).map((p) => {
                const active = urgency === p;
                const labelMap = { high: "عاجل", med: "متوسط", low: "منخفض" };
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setUrgency(p)}
                    className="flex-1 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      background: active ? "var(--accent-dim)" : "transparent",
                      borderColor: active ? "var(--accent-c)" : "var(--border-c)",
                      color: active ? "var(--accent-c)" : "var(--text-sec)",
                    }}
                  >
                    {labelMap[p]}
                  </button>
                );
              })}
            </div>
          </Field>
          <DialogFooter className="gap-2 sm:gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border px-4 py-2 text-sm"
              style={{ borderColor: "var(--border-c)", color: "var(--text-sec)" }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-md px-4 py-2 text-sm font-semibold"
              style={{ background: "var(--accent-c)", color: "#fff" }}
            >
              إرسال الطلب
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-xs font-medium" style={{ color: "var(--text-sec)" }}>
        {label}
      </div>
      {children}
    </label>
  );
}
