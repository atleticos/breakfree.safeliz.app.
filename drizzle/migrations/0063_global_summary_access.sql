CREATE OR REPLACE FUNCTION public.ces_controller_activity_period(p_year integer DEFAULT NULL, p_month integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT (public.ces_is_controller() OR public.is_ces_admin() OR public.ces_sees_all() OR EXISTS (SELECT 1 FROM public.staff_positions sp WHERE sp.user_id = auth.uid() AND (sp.position = 'marketing' OR 'marketing' = ANY(COALESCE(sp.extra_positions, ARRAY[]::text[]))))) THEN RAISE EXCEPTION 'Controller required'; END IF;
  RETURN (SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', s.user_id,
    'name', COALESCE(p.display_name, 'Sin nombre'),
    'position', s.position,
    'country', s.country,
    'phone', COALESCE(NULLIF(s.whatsapp, ''), p.basics->>'phone'),
    'sales', (SELECT count(*) FROM public.staff_consultations c JOIN public.staff_positions t ON t.user_id = c.owner_id
       WHERE c.status = 'venta'
         AND (p_year IS NULL OR extract(year FROM c.consulted_on) = p_year)
         AND (p_month IS NULL OR extract(month FROM c.consulted_on) = p_month)
         AND CASE WHEN s.position = 'asistente' THEN t.position = 'consultor' AND s.country IS NOT NULL AND t.country = s.country
                  ELSE c.owner_id = s.user_id END),
    'clients', (SELECT count(*) FROM public.community_memberships m WHERE m.trainer_id = s.user_id),
    'recentClients', (SELECT count(*) FROM public.community_memberships m WHERE m.trainer_id = s.user_id AND m.updated_at > now() - interval '30 days'),
    'lastClientAt', (SELECT max(m.updated_at) FROM public.community_memberships m WHERE m.trainer_id = s.user_id)
  )), '[]'::jsonb)
  FROM public.staff_positions s
  LEFT JOIN public.profiles p ON p.user_id = s.user_id
  WHERE s.position IN ('consultor', 'asistente'));
END $$;
REVOKE ALL ON FUNCTION public.ces_controller_activity_period(integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ces_controller_activity_period(integer, integer) TO authenticated;