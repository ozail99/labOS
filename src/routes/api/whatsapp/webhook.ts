import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

function getAdminClient() {
  const url =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

interface MsgKey {
  remoteJid: string;
  fromMe: boolean;
  id: string;
}

interface MsgContent {
  conversation?: string;
  extendedTextMessage?: { text?: string };
  imageMessage?: { caption?: string };
  videoMessage?: { caption?: string };
  documentMessage?: { caption?: string };
}

interface EvolutionMessage {
  key: MsgKey;
  message?: MsgContent;
  messageType?: string;
  messageTimestamp?: number;
  pushName?: string;
}

interface WebhookPayload {
  event: string;
  data: EvolutionMessage | EvolutionMessage[];
}

function extractBody(msg: EvolutionMessage): string {
  const m = msg.message;
  if (!m) return "";
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.documentMessage?.caption ||
    ""
  );
}

export const Route = createFileRoute("/api/whatsapp/webhook")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        let payload: WebhookPayload;
        try {
          payload = (await request.json()) as WebhookPayload;
        } catch {
          return new Response(JSON.stringify({ error: "Invalid JSON" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        if (payload.event !== "messages.upsert") {
          return new Response(JSON.stringify({ ok: true, skipped: true }), {
            headers: { "Content-Type": "application/json" },
          });
        }

        const messages = Array.isArray(payload.data)
          ? payload.data
          : [payload.data];

        const inserts = messages
          .filter((msg) => !msg.key.fromMe)
          .map((msg) => {
            const phone = msg.key.remoteJid
              .replace(/@s\.whatsapp\.net$/, "")
              .replace(/@g\.us$/, "");
            return {
              message_id: msg.key.id,
              from_number: phone,
              from_name: msg.pushName || phone,
              body: extractBody(msg),
              timestamp: msg.messageTimestamp ?? null,
              status: "open" as const,
              type: msg.messageType ?? null,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              raw: msg as unknown as Record<string, any>,
            };
          });

        if (inserts.length === 0) {
          return new Response(JSON.stringify({ ok: true, processed: 0 }), {
            headers: { "Content-Type": "application/json" },
          });
        }

        let supabase;
        try {
          supabase = getAdminClient();
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          console.error("[WhatsApp Webhook] Config error:", msg);
          return new Response(JSON.stringify({ error: msg }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any)
          .from("whatsapp_messages")
          .upsert(inserts, { onConflict: "message_id" });

        if (error) {
          console.error("[WhatsApp Webhook] Supabase error:", error);
          return new Response(
            JSON.stringify({ error: (error as { message: string }).message }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }

        return new Response(
          JSON.stringify({ ok: true, processed: inserts.length }),
          { headers: { "Content-Type": "application/json" } },
        );
      },
    },
  },
});
