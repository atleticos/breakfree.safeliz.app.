CREATE TABLE public.gestor_control_logs (
  log_date date PRIMARY KEY,
  tasks jsonb NOT NULL DEFAULT '{}'::jsonb,
  notes text NOT NULL DEFAULT '',
  contacts integer NOT NULL DEFAULT 0 CHECK (contacts >= 0 AND contacts <= 10000),
  channels text[] NOT NULL DEFAULT '{}',
  countries text[] NOT NULL DEFAULT '{}',
  updated_by uuid NOT NULL DEFAULT auth.uid(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gestor_control_logs TO authenticated;
GRANT ALL ON public.gestor_control_logs TO service_role;
ALTER TABLE public.gestor_control_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "controller reads logs" ON public.gestor_control_logs FOR SELECT TO authenticated USING (public.ces_is_controller() OR public.is_ces_admin());
CREATE POLICY "controller inserts logs" ON public.gestor_control_logs FOR INSERT TO authenticated WITH CHECK ((public.ces_is_controller() OR public.is_ces_admin()) AND updated_by = auth.uid());
CREATE POLICY "controller updates logs" ON public.gestor_control_logs FOR UPDATE TO authenticated USING (public.ces_is_controller() OR public.is_ces_admin()) WITH CHECK ((public.ces_is_controller() OR public.is_ces_admin()) AND updated_by = auth.uid());

CREATE OR REPLACE FUNCTION public.ces_controller_consultants()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT (public.ces_is_controller() OR public.is_ces_admin()) THEN RAISE EXCEPTION 'Controller required'; END IF;
  RETURN (SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', s.user_id,
    'name', COALESCE(p.display_name, 'Consultor'),
    'country', s.country,
    'email', u.email,
    'phone', COALESCE(NULLIF(s.whatsapp, ''), p.basics->>'phone'),
    'sales', (SELECT count(*) FROM public.staff_consultations c WHERE c.owner_id = s.user_id AND c.status = 'venta'),
    'clients', (SELECT count(*) FROM public.community_memberships m WHERE m.trainer_id = s.user_id),
    'activeClients', (SELECT count(*) FROM public.community_memberships m JOIN public.profiles cp ON cp.user_id = m.user_id WHERE m.trainer_id = s.user_id AND cp.last_active_at > now() - interval '30 days')
  ) ORDER BY s.country NULLS LAST, p.display_name), '[]'::jsonb)
  FROM public.staff_positions s
  LEFT JOIN public.profiles p ON p.user_id = s.user_id
  LEFT JOIN auth.users u ON u.id = s.user_id
  WHERE s.position = 'consultor');
END $$;
REVOKE ALL ON FUNCTION public.ces_controller_consultants() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ces_controller_consultants() TO authenticated;