-- Run this in Supabase SQL Editor to create the whatsapp_messages table.

CREATE TABLE IF NOT EXISTS public.whatsapp_messages (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id    TEXT        UNIQUE NOT NULL,
  from_number   TEXT        NOT NULL,
  from_name     TEXT,
  body          TEXT,
  timestamp     BIGINT,
  status        TEXT        NOT NULL DEFAULT 'open'
                            CHECK (status IN ('open', 'in_progress', 'done')),
  assigned_to   TEXT,
  lab_tag       TEXT,
  type          TEXT,
  raw           JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read all messages
CREATE POLICY "authenticated_select"
  ON public.whatsapp_messages FOR SELECT
  TO authenticated USING (true);

-- Authenticated users can update messages (status changes, assignments)
CREATE POLICY "authenticated_update"
  ON public.whatsapp_messages FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- Authenticated users can insert (also covers webhook via service role which bypasses RLS)
CREATE POLICY "authenticated_insert"
  ON public.whatsapp_messages FOR INSERT
  TO authenticated WITH CHECK (true);

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.whatsapp_messages;
