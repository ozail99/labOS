import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { init } = useAuthStore();

  useEffect(() => {
    void init();
  }, [init]);

  // Login temporarily disabled — all routes are publicly accessible.
  return <>{children}</>;
}
