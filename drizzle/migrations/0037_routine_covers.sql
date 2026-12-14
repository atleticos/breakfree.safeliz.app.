CREATE TABLE public.routine_covers(
  key text PRIMARY KEY CHECK (key ~ '^(level:[a-z]+|plan:[0-9a-f-]{36})$'),
  path text NOT NULL,
  updated_by uuid NOT NULL DEFAULT auth.uid(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.routine_covers TO authenticated;
GRANT ALL ON public.routine_covers TO service_role;
ALTER TABLE public.routine_covers ENABLE ROW LEVEL SECURITY;
CREATE POLICY routine_covers_read ON public.routine_covers FOR SELECT TO authenticated USING (true);
CREATE POLICY routine_covers_insert ON public.routine_covers FOR INSERT TO authenticated WITH CHECK (public.ces_sees_all() AND updated_by = auth.uid() AND path LIKE 'routine-covers/%');
CREATE POLICY routine_covers_update ON public.routine_covers FOR UPDATE TO authenticated USING (public.ces_sees_all()) WITH CHECK (public.ces_sees_all() AND updated_by = auth.uid() AND path LIKE 'routine-covers/%');
CREATE POLICY routine_covers_delete ON public.routine_covers FOR DELETE TO authenticated USING (public.ces_sees_all());