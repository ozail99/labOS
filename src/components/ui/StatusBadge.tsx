import type { ReactNode } from "react";
import { TOKEN_COLORS, type TokenColor, type Token } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

interface Props {
  token?: Token;
  color?: TokenColor;
  children?: ReactNode;
  size?: "sm" | "md";
  dot?: boolean;
}

export function Badge({ token, color, children, size = "sm", dot }: Props) {
  const { lang } = useI18n();
  const c = TOKEN_COLORS[color ?? token?.color ?? "gray"];
  const label = children ?? (token ? token[lang] : null);

  const padding = size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-md ${padding}`}
      style={{ background: c.bg, color: c.fg }}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.fg }} />}
      {label}
    </span>
  );
}
