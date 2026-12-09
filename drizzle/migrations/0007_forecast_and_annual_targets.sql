ALTER TABLE public.offers ADD COLUMN IF NOT EXISTS include_in_forecast boolean NOT NULL DEFAULT false;
CREATE TABLE public.annual_targets (
  year integer PRIMARY KEY,
  budget numeric NOT NULL DEFAULT 0,
  manual_ordered numeric,
  manual_forecast numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.annual_targets TO anon, authenticated;
GRANT ALL ON public.annual_targets TO service_role;
ALTER TABLE public.annual_targets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "annual targets open access" ON public.annual_targets FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);