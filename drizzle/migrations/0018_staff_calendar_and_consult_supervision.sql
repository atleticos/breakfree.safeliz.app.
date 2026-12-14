CREATE POLICY "supervisor select" ON public.staff_consultations FOR SELECT TO authenticated USING (public.ces_is_staff() AND owner_id <> auth.uid() AND (public.is_ces_admin() OR public.ces_sees_trainer(owner_id)));

CREATE TABLE public.staff_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL DEFAULT 'evento' CHECK (kind IN ('evento','tarea')),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 2000),
  place text NOT NULL DEFAULT '' CHECK (length(place) <= 200),
  starts_at timestamptz NOT NULL,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_events TO authenticated;
GRANT ALL ON public.staff_events TO service_role;
ALTER TABLE public.staff_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read" ON public.staff_events FOR SELECT TO authenticated USING (public.ces_is_staff());
CREATE POLICY "staff insert" ON public.staff_events FOR INSERT TO authenticated WITH CHECK (public.ces_is_staff() AND created_by = auth.uid());
CREATE POLICY "owner update" ON public.staff_events FOR UPDATE TO authenticated USING (created_by = auth.uid() OR public.is_ces_admin());
CREATE POLICY "owner delete" ON public.staff_events FOR DELETE TO authenticated USING (created_by = auth.uid() OR public.is_ces_admin());

CREATE TABLE public.staff_event_responses (
  event_id uuid NOT NULL REFERENCES public.staff_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  attending boolean,
  done boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_event_responses TO authenticated;
GRANT ALL ON public.staff_event_responses TO service_role;
ALTER TABLE public.staff_event_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read" ON public.staff_event_responses FOR SELECT TO authenticated USING (public.ces_is_staff());
CREATE POLICY "own insert" ON public.staff_event_responses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.ces_is_staff());
CREATE POLICY "own update" ON public.staff_event_responses FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "own delete" ON public.staff_event_responses FOR DELETE TO authenticated USING (user_id = auth.uid());