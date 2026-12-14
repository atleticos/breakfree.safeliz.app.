CREATE TABLE public.staff_consultations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL DEFAULT auth.uid(),
 client text NOT NULL CHECK (length(client) BETWEEN 1 AND 200),
 place text NOT NULL DEFAULT '' CHECK (length(place) <= 200),
 consulted_on date NOT NULL DEFAULT current_date,
 status text NOT NULL DEFAULT 'programada' CHECK (status IN ('venta','no_vendido','programada')),
 kit text NOT NULL DEFAULT '' CHECK (kit IN ('','oro','plata','ninguno')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_consultations TO authenticated;
GRANT ALL ON public.staff_consultations TO service_role;
ALTER TABLE public.staff_consultations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own select" ON public.staff_consultations FOR SELECT TO authenticated USING (owner_id = auth.uid() AND public.ces_is_staff());
CREATE POLICY "own insert" ON public.staff_consultations FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND public.ces_is_staff());
CREATE POLICY "own update" ON public.staff_consultations FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid() AND public.ces_is_staff());
CREATE POLICY "own delete" ON public.staff_consultations FOR DELETE TO authenticated USING (owner_id = auth.uid());