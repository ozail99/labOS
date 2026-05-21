import { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

export function PagePlaceholder({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        {children ?? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="rounded-full bg-primary/10 p-4 text-primary">
                <Construction className="h-8 w-8" />
              </div>
              <h2 className="text-lg font-semibold">قيد التطوير</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                هذه الوحدة جزء من النسخة القادمة من LabOS. تم إعداد البنية والتصميم، وستُفعَّل
                الوظائف عند الاتصال بقاعدة البيانات.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
