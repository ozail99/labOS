import { createFileRoute } from "@tanstack/react-router";
import { StubPage } from "@/components/layout/stub-page";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "الإعدادات — LabOS" }] }),
  component: () => <StubPage title="الإعدادات" description="إعدادات النظام والمظهر." />,
});
