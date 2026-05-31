import { create } from "zustand";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

export type Role = "technician" | "supervisor" | "head" | "doctor";

// Note: the "doctor" role is retained in the DB enum but the doctor portal UI has been removed.

interface AuthState {
  session: Session | null;
  user: User | null;
  role: Role | null;
  loading: boolean;
  init: () => Promise<void>;
  signOut: () => Promise<void>;
}

const ROLE_PRIORITY: Role[] = ["head", "supervisor", "technician", "doctor"];

async function fetchPrimaryRole(userId: string): Promise<Role | null> {
  const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (error || !data?.length) return null;
  const roles = data.map((r) => r.role as Role);
  return ROLE_PRIORITY.find((r) => roles.includes(r)) ?? roles[0];
}

export function landingPathForRole(role: Role | null): string {
  switch (role) {
    case "technician":
    case "supervisor":
      return "/portal";
    case "head":
      return "/reports";
    default:
      return "/login";
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  role: null,
  loading: true,
  init: async () => {
    // Listener first, then getSession (per Supabase guidance)
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
      const uid = session?.user?.id;
      if (uid) {
        // defer to avoid deadlock inside callback
        setTimeout(async () => {
          const role = await fetchPrimaryRole(uid);
          set({ role });
        }, 0);
      } else {
        set({ role: null });
      }
    });
    const { data } = await supabase.auth.getSession();
    set({ session: data.session, user: data.session?.user ?? null });
    if (data.session?.user) {
      const role = await fetchPrimaryRole(data.session.user.id);
      set({ role });
    }
    set({ loading: false });
    void get;
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, role: null });
  },
}));
