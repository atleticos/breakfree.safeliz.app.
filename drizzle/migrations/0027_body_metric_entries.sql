CREATE TABLE public.body_metric_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 metric text NOT NULL CHECK (metric ~ '^[a-z0-9_:-]{1,60}$'),
 value numeric NOT NULL CHECK (value > -10000 AND value < 100000),
 value2 numeric CHECK (value2 IS NULL OR (value2 > -10000 AND value2 < 100000)),
 measured_on date NOT NULL DEFAULT current_date,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX body_metric_entries_user_idx ON public.body_metric_entries(user_id, metric, measured_on);
GRANT SELECT, INSERT, DELETE ON public.body_metric_entries TO authenticated;
GRANT ALL ON public.body_metric_entries TO service_role;
ALTER TABLE public.body_metric_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own metric read" ON public.body_metric_entries FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own metric insert" ON public.body_metric_entries FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "own metric delete" ON public.body_metric_entries FOR DELETE TO authenticated USING (user_id = auth.uid());