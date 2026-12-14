CREATE TABLE public.staff_positions(
  user_id uuid PRIMARY KEY REFERENCES public.user_roles(user_id) ON DELETE CASCADE,
  position text NOT NULL CHECK (position IN ('gerente','consultor','asistente','marketing','comercial')),
  country text CHECK (country IS NULL OR country ~ '^[A-Z]{2}$'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.staff_positions TO authenticated;
GRANT ALL ON public.staff_positions TO service_role;
ALTER TABLE public.staff_positions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read positions" ON public.staff_positions FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.ces_is_staff());
CREATE UNIQUE INDEX staff_positions_one_assistant_per_country ON public.staff_positions(country) WHERE position='asistente';

ALTER TABLE public.profiles ADD COLUMN last_active_at timestamptz NOT NULL DEFAULT now();
CREATE OR REPLACE FUNCTION public.ces_touch_activity() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN IF NEW.progress IS DISTINCT FROM OLD.progress THEN NEW.last_active_at := now(); END IF; RETURN NEW; END $$;
CREATE TRIGGER ces_touch_activity BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.ces_touch_activity();

CREATE OR REPLACE FUNCTION public.ces_my_position() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
SELECT CASE WHEN public.is_ces_admin() THEN 'gerente'
 WHEN public.ces_is_staff() THEN COALESCE((SELECT position FROM public.staff_positions WHERE user_id=auth.uid()),'consultor')
 ELSE 'cliente' END $$;

CREATE OR REPLACE FUNCTION public.ces_sees_trainer(p_trainer uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
SELECT public.is_ces_admin() OR p_trainer = auth.uid() OR EXISTS(
  SELECT 1 FROM public.staff_positions me JOIN public.staff_positions them ON them.country = me.country
  WHERE me.user_id = auth.uid() AND me.position = 'asistente' AND them.user_id = p_trainer AND them.position = 'consultor') $$;

CREATE OR REPLACE FUNCTION public.ces_set_position(p_user uuid, p_position text, p_country text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
 IF NOT public.is_ces_admin() THEN RAISE EXCEPTION 'Manager required'; END IF;
 IF p_user = auth.uid() THEN RAISE EXCEPTION 'Cannot change your own role'; END IF;
 IF p_position NOT IN ('gerente','consultor','asistente','marketing','comercial') THEN RAISE EXCEPTION 'Invalid role'; END IF;
 IF p_position='asistente' AND p_country IS NULL THEN RAISE EXCEPTION 'Country required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Staff not found'; END IF;
 UPDATE public.user_roles SET role = CASE WHEN p_position='gerente' THEN 'admin' ELSE 'staff' END WHERE user_id=p_user;
 INSERT INTO public.staff_positions(user_id,position,country) VALUES(p_user,p_position,p_country)
 ON CONFLICT(user_id) DO UPDATE SET position=excluded.position,country=excluded.country,updated_at=now();
END $$;
REVOKE ALL ON FUNCTION public.ces_set_position(uuid,text,text) FROM PUBLIC, anon;

CREATE OR REPLACE FUNCTION public.ces_community_directory()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
IF public.ces_is_staff() THEN RETURN jsonb_build_object('members',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',p.user_id,'name',p.display_name,'country',m.country,'trainerId',m.trainer_id,'phone',p.basics->>'phone','address',p.basics->>'address') ORDER BY p.display_name),'[]'::jsonb) FROM public.profiles p LEFT JOIN public.community_memberships m ON m.user_id=p.user_id WHERE NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=p.user_id AND r.role IN ('staff','admin')) AND (public.is_ces_admin() OR public.ces_sees_trainer(m.trainer_id))),'trainers',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',r.user_id,'name',COALESCE(p.display_name,'Entrenador'),'position',CASE WHEN r.role='admin' THEN 'gerente' ELSE COALESCE(s.position,'consultor') END,'country',s.country)),'[]'::jsonb) FROM public.user_roles r LEFT JOIN public.profiles p ON p.user_id=r.user_id LEFT JOIN public.staff_positions s ON s.user_id=r.user_id WHERE r.role IN ('staff','admin') AND public.ces_sees_trainer(r.user_id)),'position',public.ces_my_position());
END IF;
RETURN jsonb_build_object('membership',(SELECT jsonb_build_object('country',m.country,'trainerId',m.trainer_id,'trainerName',COALESCE(p.display_name,'Entrenador')) FROM public.community_memberships m LEFT JOIN public.profiles p ON p.user_id=m.trainer_id WHERE m.user_id=auth.uid())); END $function$;

CREATE OR REPLACE FUNCTION public.ces_referral_dashboard()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL OR NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
  RETURN jsonb_build_object(
    'referrals', COALESCE((SELECT jsonb_agg(jsonb_build_object('clientId',a.client_id,'name',p.display_name,'source',a.source,'attributedAt',a.attributed_at) ORDER BY a.attributed_at DESC) FROM public.client_coach_attributions a JOIN public.profiles p ON p.user_id=a.client_id WHERE public.ces_sees_trainer(a.coach_id)),'[]'::jsonb),
    'sales', COALESCE((SELECT jsonb_agg(jsonb_build_object('id',s.id,'buyerName',p.display_name,'productTitle',c.title,'amountMinor',s.amount_minor,'currency',s.currency,'commissionMinor',s.commission_minor,'rateBps',s.commission_rate_bps,'status',s.status,'createdAt',s.created_at) ORDER BY s.created_at DESC) FROM public.catalog_sales s JOIN public.profiles p ON p.user_id=s.buyer_id JOIN public.catalog_products c ON c.id=s.product_id WHERE public.ces_sees_trainer(s.coach_id)),'[]'::jsonb)
  );
END $function$;

CREATE OR REPLACE FUNCTION public.ces_workout_history(p_member uuid)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE result jsonb; BEGIN IF auth.uid() IS NULL OR NOT(p_member=auth.uid() OR public.is_ces_admin() OR (public.ces_is_staff() AND EXISTS(SELECT 1 FROM public.community_memberships WHERE user_id=p_member AND public.ces_sees_trainer(trainer_id)))) THEN RAISE EXCEPTION 'Not permitted'; END IF; SELECT COALESCE(jsonb_agg(jsonb_build_object('day',d.key,'logId',l.key,'log',l.value)),'[]'::jsonb) INTO result FROM public.profiles p CROSS JOIN LATERAL jsonb_each(COALESCE(p.progress->'days','{}'::jsonb)) d CROSS JOIN LATERAL jsonb_each(COALESCE(d.value->'workoutLogs','{}'::jsonb)) l WHERE p.user_id=p_member; RETURN jsonb_build_object('sessions',result,'comments',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',c.id,'day',c.day_key,'logId',c.log_id,'body',c.body,'createdAt',c.created_at) ORDER BY c.created_at),'[]'::jsonb) FROM public.workout_coach_comments c WHERE c.member_id=p_member)); END $function$;

CREATE OR REPLACE FUNCTION public.ces_usage_metrics() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
 RETURN jsonb_build_object(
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
    AND (public.is_ces_admin() OR public.ces_sees_trainer(m.trainer_id))),'[]'::jsonb),
 'sales', COALESCE((SELECT jsonb_agg(jsonb_build_object('coachId',s.coach_id,'amountMinor',s.amount_minor,'currency',s.currency,'commissionMinor',s.commission_minor,'status',s.status,'createdAt',s.created_at,'kind',c.kind))
  FROM public.catalog_sales s JOIN public.catalog_products c ON c.id=s.product_id WHERE public.ces_sees_trainer(s.coach_id)),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.ces_usage_metrics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ces_usage_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ces_set_position(uuid,text,text) TO authenticated;