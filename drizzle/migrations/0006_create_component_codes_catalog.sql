CREATE TABLE public.component_codes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 family text NOT NULL,
 product_name text NOT NULL,
 code text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.component_codes TO anon, authenticated;
GRANT ALL ON public.component_codes TO service_role;
ALTER TABLE public.component_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Catalog public read" ON public.component_codes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Catalog public insert" ON public.component_codes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Catalog public update" ON public.component_codes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Catalog public delete" ON public.component_codes FOR DELETE TO anon, authenticated USING (true);
CREATE INDEX component_codes_family_product_idx ON public.component_codes (family, product_name);
INSERT INTO public.component_codes (family, product_name, code) VALUES
('Batterie','24UP200','803000849'),
('Batterie','48TL200 Modbus','803000739'),
('Batterie','48TL200 Canbus','803000769'),
('Batterie','110UP80','803000760'),
('Batterie','125UP80','803000741'),
('Batterie','220UP40','803000762'),
('Batterie','250UP40','803000743'),
('Batterie','380UP40H','803000780'),
('Batterie','450UP40H','803000774'),
('Monitoring','SMC+Monitor','960098'),
('Monitoring','SMC+Hub','802107533'),
('Monitoring','SMC+Connect Kit','803000840'),
('Monitoring','Tablet bracket','803000749'),
('Cavi','Cavo TL 500mm','802106434'),
('Cavi','Cavo TL 3000mm','802106988'),
('Cavi','Cavo TL 1000mm','802107091'),
('Cavi','Kit polari TL','803005627'),
('Cavi','Cavo power 3m','802106915'),
('Cavi','Cavo power 10m','802107484'),
('Cavi','Cavo power marine 3m','802107250'),
('Cavi','Cavo power marine 5m','802107658'),
('Cavi','Cavo power marine 10m','802107455'),
('Cavi','Cavo signal 3m','802106916'),
('Cavi','Cavo signal 10m','802107023'),
('Cavi','Cavo signal marine 3m','802107310'),
('Cavi','Cavo signal marine 5m','802107659'),
('Junction box','Fuse box','802107256'),
('Junction box','Junction box 4 posizioni + c','802107279'),
('Junction box','Junction box 6 posizioni + c','803000756'),
('Junction box','Junction box 6 posizioni 400','802107234'),
('Junction box','Staffa superiore JB','802107330'),
('Rack','Rack con bus 2 posizioni','803000746'),
('Rack','Rack con bus 4 posizioni','803000747'),
('Rack','Rack con bus 6 posizioni','803000748'),
('Rack','Rack 2 posizioni','802107320'),
('Rack','Rack 2 posizioni sismico','802107605'),
('Rack','Rack 4 posizioni','802107322'),
('Rack','Rack 4 posizioni sismico','802107606'),
('Rack','Rack 6 posizioni','802107324'),
('Rack','Rack 6 posizioni sismico','802107607'),
('Packaging','Packaging singolo','803000699'),
('Packaging','Packaging doppio','803000685');