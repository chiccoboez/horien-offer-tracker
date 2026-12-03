ALTER TABLE public.projects ADD COLUMN submitted_offers JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.offers
  ADD COLUMN po_number TEXT,
  ADD COLUMN project_files JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.customers
  ADD COLUMN customer_type TEXT,
  ADD COLUMN pricelist_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN customer_conditions JSONB NOT NULL DEFAULT '{"delivery":"","payment_terms":"","warranty":""}'::jsonb,
  ADD COLUMN pricelist_notes TEXT;