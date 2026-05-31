import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/labs/$labCode")({
  component: () => <Outlet />,
});