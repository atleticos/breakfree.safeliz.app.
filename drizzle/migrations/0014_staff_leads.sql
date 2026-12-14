CREATE TABLE public.staff_leads(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 120),
  contact text NOT NULL DEFAULT '' CHECK (length(contact) <= 160),
  country text CHECK (country IS NULL OR country ~ '^[A-Z]{2}$'),
  source text NOT NULL DEFAULT 'Desconocido' CHECK (length(source) <= 60),
  status text NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo','contactado','cita','convertido','perdido')),
  notes text NOT NULL DEFAULT '' CHECK (length(notes) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_leads TO authenticated;
GRANT ALL ON public.staff_leads TO service_role;
ALTER TABLE public.staff_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads leads" ON public.staff_leads FOR SELECT TO authenticated USING (owner_id = auth.uid() AND public.ces_is_staff());
CREATE POLICY "Owner creates leads" ON public.staff_leads FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND public.ces_is_staff());
CREATE POLICY "Owner updates leads" ON public.staff_leads FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owner deletes leads" ON public.staff_leads FOR DELETE TO authenticated USING (owner_id = auth.uid());