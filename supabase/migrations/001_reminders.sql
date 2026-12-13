-- Supabase / Postgres schema for double-opt-in deadline email reminders
-- Keep outside public/ directory. Enforce RLS for client roles; API routes use SERVICE_ROLE_KEY.

CREATE TABLE IF NOT EXISTS public.reminder_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  jurisdiction TEXT NOT NULL DEFAULT 'IN',
  saved_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'unsubscribed')),
  confirm_token_hash TEXT,
  confirm_expires_at TIMESTAMPTZ,
  unsubscribe_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  confirmed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reminder_subscribers_status
  ON public.reminder_subscribers (status)
  WHERE status = 'active';

ALTER TABLE public.reminder_subscribers ENABLE ROW LEVEL SECURITY;

-- Deny all direct anon/authenticated browser access; server API routes use service role.
DROP POLICY IF EXISTS "No public access to reminder subscribers" ON public.reminder_subscribers;
CREATE POLICY "No public access to reminder subscribers"
  ON public.reminder_subscribers
  FOR ALL
  USING (false)
  WITH CHECK (false);
