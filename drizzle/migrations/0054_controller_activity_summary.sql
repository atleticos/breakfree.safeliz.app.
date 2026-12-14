CREATE OR REPLACE FUNCTION public.ces_controller_activity()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT (public.ces_is_controller() OR public.is_ces_admin()) THEN RAISE EXCEPTION 'Controller required'; END IF;
  RETURN (SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', s.user_id,
    'name', COALESCE(p.display_name, 'Sin nombre'),
    'position', s.position,
    'country', s.country,
    'phone', COALESCE(NULLIF(s.whatsapp, ''), p.basics->>'phone'),
    'sales', (SELECT count(*) FROM public.staff_consultations c WHERE c.owner_id = s.user_id AND c.status = 'venta'),
    'clients', (SELECT count(*) FROM public.community_memberships m WHERE m.trainer_id = s.user_id),
    'recentClients', (SELECT count(*) FROM public.community_memberships m JOIN public.profiles cp ON cp.user_id = m.user_id WHERE m.trainer_id = s.user_id AND cp.created_at > now() - interval '30 days'),
    'lastClientAt', (SELECT max(cp.created_at) FROM public.community_memberships m JOIN public.profiles cp ON cp.user_id = m.user_id WHERE m.trainer_id = s.user_id)
  )), '[]'::jsonb)
  FROM public.staff_positions s
  LEFT JOIN public.profiles p ON p.user_id = s.user_id
  WHERE s.position IN ('consultor', 'asistente'));
END $$;
REVOKE ALL ON FUNCTION public.ces_controller_activity() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ces_controller_activity() TO authenticated;