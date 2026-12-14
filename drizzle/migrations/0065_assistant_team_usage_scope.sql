CREATE OR REPLACE FUNCTION public.ces_usage_metrics() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_all boolean := public.ces_sees_all(); v_pos text := public.ces_my_position(); v_country text := public.ces_my_country();
BEGIN
 IF auth.uid() IS NULL OR NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
 RETURN jsonb_build_object(
 'scopeCountry', CASE WHEN NOT v_all AND v_pos='asistente' THEN v_country END,
 'members', COALESCE((SELECT jsonb_agg(jsonb_build_object(
   'id',p.user_id,'name',p.display_name,'country',m.country,'trainerId',m.trainer_id,
   'joinedAt',u.created_at,'lastActiveAt',p.last_active_at,'lastSignInAt',u.last_sign_in_at,
   'sex',p.basics->>'sex','birthDate',p.basics->>'birthDate',
   'daysCompleted',(SELECT count(*) FROM jsonb_each(COALESCE(p.progress->'days','{}'::jsonb)) d WHERE d.value->>'dayComplete'='true'),
   'workouts',(SELECT count(*) FROM jsonb_each(COALESCE(p.progress->'days','{}'::jsonb)) d CROSS JOIN LATERAL jsonb_each(COALESCE(d.value->'workoutLogs','{}'::jsonb)) l),
   'week',(SELECT max(week) FROM public.program_week_access w WHERE w.user_id=p.user_id),
   'posts',(SELECT count(*) FROM public.community_posts c WHERE c.author_id=p.user_id),
   'messages',(SELECT count(*) FROM public.trainer_messages t WHERE t.sender_id=p.user_id),
   'purchases',(SELECT count(*) FROM public.catalog_sales s WHERE s.buyer_id=p.user_id AND s.status='completed')))
  FROM public.profiles p JOIN auth.users u ON u.id=p.user_id LEFT JOIN public.community_memberships m ON m.user_id=p.user_id
  WHERE NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=p.user_id AND r.role IN ('staff','admin'))
    AND (v_all OR public.ces_sees_trainer(m.trainer_id))),'[]'::jsonb),
 'sales', COALESCE((SELECT jsonb_agg(jsonb_build_object('coachId',s.coach_id,'amountMinor',s.amount_minor,'currency',s.currency,'commissionMinor',s.commission_minor,'status',s.status,'createdAt',s.created_at,'kind',c.kind))
  FROM public.catalog_sales s JOIN public.catalog_products c ON c.id=s.product_id WHERE public.ces_sees_trainer(s.coach_id)),'[]'::jsonb));
END $function$;
REVOKE ALL ON FUNCTION public.ces_usage_metrics() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ces_usage_metrics() TO authenticated, service_role;