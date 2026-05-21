import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { GraduationCap, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { landingPathForRole, useAuthStore, type Role } from "@/stores/auth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول — LabOS" },
      { name: "description", content: "تسجيل الدخول إلى نظام LabOS." },
    ],
  }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().trim().email("بريد إلكتروني غير صالح").max(255),
  password: z.string().min(6, "كلمة المرور قصيرة").max(100),
});

const schemaSignup = schema.extend({
  name: z.string().trim().min(2, "الاسم قصير").max(100),
});

async function fetchPrimaryRole(userId: string): Promise<Role | null> {
  const order: Role[] = ["head", "supervisor", "technician", "doctor"];
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!data?.length) return null;
  const roles = data.map((r) => r.role as Role);
  return order.find((r) => roles.includes(r)) ?? roles[0];
}

function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const parsed = schemaSignup.safeParse({ email, password, name });
        if (!parsed.success) {
          toast.error(parsed.error.errors[0].message);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: parsed.data.name },
          },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (!data.session) {
          toast.success("تم إنشاء الحساب — يرجى تأكيد البريد الإلكتروني للمتابعة.");
          return;
        }
        const role = await fetchPrimaryRole(data.user!.id);
        useAuthStore.setState({ session: data.session, user: data.user, role });
        toast.success("مرحباً بك في LabOS");
        router.navigate({ to: landingPathForRole(role) as "/portal" });
      } else {
        const parsed = schema.safeParse({ email, password });
        if (!parsed.success) {
          toast.error(parsed.error.errors[0].message);
          return;
        }
        const { data, error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        const role = await fetchPrimaryRole(data.user.id);
        useAuthStore.setState({ session: data.session, user: data.user, role });
        router.navigate({ to: landingPathForRole(role) as "/portal" });
      }
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error("تعذّر تسجيل الدخول عبر Google");
      setLoading(false);
      return;
    }
    if (result.redirected) return;
    // tokens returned, session set
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      const role = await fetchPrimaryRole(data.session.user.id);
      useAuthStore.setState({
        session: data.session,
        user: data.session.user,
        role,
      });
      router.navigate({ to: landingPathForRole(role) as "/portal" });
    }
  };

  return (
    <div
      dir="rtl"
      className="flex min-h-screen items-center justify-center px-4"
      style={{ background: "var(--page-bg)" }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          background: "var(--card-bg)",
          borderColor: "var(--border-c)",
        }}
      >
        <div className="px-8 pb-2 pt-8 text-center">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: "var(--accent-dim)", color: "var(--accent-c)" }}
          >
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold" style={{ color: "var(--text-pri)" }}>
            LabOS
          </h1>
          <p className="mt-1 text-xs" style={{ color: "var(--text-sec)" }}>
            مختبرات هندسة الحاسوب · جامعة الكويت
          </p>
        </div>

        <div
          className="mx-8 mt-4 grid grid-cols-2 rounded-lg border p-1"
          style={{ borderColor: "var(--border-c)", background: "var(--card-bg2)" }}
        >
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                background: mode === m ? "var(--accent-dim)" : "transparent",
                color: mode === m ? "var(--accent-c)" : "var(--text-sec)",
              }}
            >
              {m === "login" ? "تسجيل الدخول" : "إنشاء حساب"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3 p-8 pt-6">
          {mode === "signup" && (
            <Field
              label="الاسم"
              value={name}
              onChange={setName}
              type="text"
              placeholder="د. عبدالله"
            />
          )}
          <Field
            label="البريد الإلكتروني"
            value={email}
            onChange={setEmail}
            type="email"
            placeholder="name@ku.edu.kw"
          />
          <Field
            label="كلمة المرور"
            value={password}
            onChange={setPassword}
            type="password"
            placeholder="••••••••"
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              background: "var(--accent-c)",
              color: "var(--page-bg)",
            }}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "دخول" : "إنشاء الحساب"}
          </button>

          <div className="relative my-3">
            <div className="absolute inset-0 flex items-center" aria-hidden>
              <div className="w-full border-t" style={{ borderColor: "var(--border-c)" }} />
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span
                className="px-2"
                style={{
                  background: "var(--card-bg)",
                  color: "var(--text-sec)",
                }}
              >
                أو
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={google}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--card-bg2)] disabled:opacity-60"
            style={{
              borderColor: "var(--border-c)",
              color: "var(--text-pri)",
            }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path
                fill="#EA4335"
                d="M12 11v3.6h5.1c-.2 1.4-1.6 4-5.1 4-3.1 0-5.6-2.6-5.6-5.7s2.5-5.7 5.6-5.7c1.7 0 2.9.7 3.6 1.4l2.5-2.4C16.4 4.6 14.4 3.7 12 3.7 7.3 3.7 3.5 7.5 3.5 12.2S7.3 20.7 12 20.7c6.9 0 8.5-6 7.9-9.3H12z"
              />
            </svg>
            متابعة عبر Google
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium" style={{ color: "var(--text-sec)" }}>
        {label}
      </span>
      <input
        type={type}
        required
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--accent-c)]"
        style={{
          background: "var(--input-bg)",
          borderColor: "var(--border-c)",
          color: "var(--text-pri)",
        }}
      />
    </label>
  );
}
