CREATE TABLE public.consultant_communication_status (
  consultant_id uuid PRIMARY KEY,
  status text NOT NULL DEFAULT 'none' CHECK (status IN ('none','green','yellow','red')),
  updated_by uuid NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.consultant_communication_status TO authenticated;
GRANT ALL ON public.consultant_communication_status TO service_role;
ALTER TABLE public.consultant_communication_status ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Control reads communication status" ON public.consultant_communication_status FOR SELECT TO authenticated
  USING ((select public.ces_is_controller()) OR (select public.ces_sees_all()));
CREATE POLICY "Control inserts communication status" ON public.consultant_communication_status FOR INSERT TO authenticated
  WITH CHECK (((select public.ces_is_controller()) OR (select public.ces_sees_all())) AND updated_by = (select auth.uid()));
CREATE POLICY "Control updates communication status" ON public.consultant_communication_status FOR UPDATE TO authenticated
  USING ((select public.ces_is_controller()) OR (select public.ces_sees_all()))
  WITH CHECK (((select public.ces_is_controller()) OR (select public.ces_sees_all())) AND updated_by = (select auth.uid()));