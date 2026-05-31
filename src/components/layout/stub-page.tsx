import { ReactNode } from "react";
import { DashboardLayout } from "./dashboard-layout";
import { Construction } from "lucide-react";

export function StubPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
            {title}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-sec)" }}>
            {description}
          </p>
        </div>
        {children ?? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-xl border py-20 text-center"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--border-c)",
            }}
          >
            <div
              className="rounded-full p-4"
              style={{
                background: "var(--accent-dim)",
                color: "var(--accent-c)",
              }}
            >
              <Construction className="h-7 w-7" />
            </div>
            <h2 className="text-base font-semibold" style={{ color: "var(--text-pri)" }}>
              قيد التطوير
            </h2>
            <p className="max-w-md text-sm" style={{ color: "var(--text-sec)" }}>
              هذه الوحدة جزء من النسخة القادمة من LabOS.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
