-- Live statutory sync, calendar extensions, clash alerts & weekly digest telemetry
-- Keep RLS enabled; server API routes use SERVICE_ROLE_KEY or Vercel Blob private store.

CREATE TABLE IF NOT EXISTS public.live_automation_state (
  key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.live_automation_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "No public direct access to live automation state" ON public.live_automation_state;
CREATE POLICY "No public direct access to live automation state"
  ON public.live_automation_state
  FOR ALL
  USING (false)
  WITH CHECK (false);
