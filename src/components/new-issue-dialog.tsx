import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useLabStore, type Issue } from "@/stores/mock-data";

export function NewIssueDialog({ trigger }: { trigger: ReactNode }) {
  const addIssue = useLabStore((s) => s.addIssue);
  const [open, setOpen] = useState(false);
  const [lab, setLab] = useState("LAB-01");
  const [device, setDevice] = useState("");
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Issue["priority"]>("med");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!device.trim() || !text.trim()) {
      toast.error("الرجاء تعبئة جميع الحقول");
      return;
    }
    addIssue({ lab, device: device.trim(), text: text.trim(), priority });
    toast.success("تم إنشاء البلاغ");
    setOpen(false);
    setDevice("");
    setText("");
    setPriority("med");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent dir="rtl" className="max-h-[90vh] w-[95vw] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>بلاغ جديد</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="المختبر">
            <select
              value={lab}
              onChange={(e) => setLab(e.target.value)}
              className="w-full rounded-md border bg-[var(--input-bg)] px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-c)", color: "var(--text-pri)" }}
            >
              {["LAB-01", "LAB-03", "LAB-07", "LAB-12", "LAB-15", "LAB-19"].map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="الجهاز">
            <input
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              placeholder="مثال: PC-14"
              className="w-full rounded-md border bg-[var(--input-bg)] px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-c)", color: "var(--text-pri)" }}
            />
          </Field>
          <Field label="الوصف">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder="اكتب وصف العطل..."
              className="w-full rounded-md border bg-[var(--input-bg)] px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-c)", color: "var(--text-pri)" }}
            />
          </Field>
          <Field label="الأولوية">
            <div className="flex gap-2">
              {(["high", "med", "low"] as const).map((p) => {
                const active = priority === p;
                const labelMap = { high: "عاجل", med: "متوسط", low: "منخفض" };
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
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
              إنشاء البلاغ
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
