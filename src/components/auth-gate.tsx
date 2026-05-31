import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { useRouter, useMatchRoute } from "@tanstack/react-router";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { init, session, loading } = useAuthStore();
  const router = useRouter();
  const matchRoute = useMatchRoute();
  const isLoginPage = matchRoute({ to: "/login" });

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    if (!loading && !session && !isLoginPage) {
      router.navigate({ to: "/login" });
    }
  }, [loading, session, isLoginPage, router]);

  if (loading) return null;

  return <>{children}</>;
}
