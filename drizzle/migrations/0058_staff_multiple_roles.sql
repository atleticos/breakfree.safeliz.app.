ALTER TABLE public.staff_positions ADD COLUMN IF NOT EXISTS extra_positions text[] NOT NULL DEFAULT '{}';

CREATE OR REPLACE FUNCTION public.ces_has_position(p_user uuid, p_pos text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT EXISTS(SELECT 1 FROM public.staff_positions WHERE user_id=p_user AND (position=p_pos OR p_pos = ANY(extra_positions))) $$;

CREATE OR REPLACE FUNCTION public.ces_sees_all()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT public.is_ces_admin() OR public.ces_has_position(auth.uid(),'administrador') OR public.ces_has_position(auth.uid(),'gerente') $$;

CREATE OR REPLACE FUNCTION public.ces_is_controller()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT public.ces_has_position(auth.uid(),'gestor_control') $$;

CREATE OR REPLACE FUNCTION public.ces_sees_trainer(p_trainer uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
SELECT public.ces_sees_all() OR public.ces_is_controller() OR p_trainer = auth.uid() OR EXISTS(
  SELECT 1 FROM public.staff_positions me JOIN public.staff_positions them ON them.country = me.country
  WHERE me.user_id = auth.uid() AND (me.position = 'asistente' OR 'asistente' = ANY(me.extra_positions)) AND me.country IS NOT NULL AND them.user_id = p_trainer AND (them.position = 'consultor' OR 'consultor' = ANY(them.extra_positions))) $$;

CREATE OR REPLACE FUNCTION public.ces_can_edit_group(p_key text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT auth.uid() IS NOT NULL AND public.ces_sees_all() AND (p_key='international' OR p_key ~ '^country:[A-Z]{2}$' OR p_key ~ '^trainer:[0-9a-f-]{36}$') $$;

CREATE OR REPLACE FUNCTION public.ces_my_position()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
SELECT CASE WHEN public.is_ces_admin() OR public.ces_has_position(auth.uid(),'gerente') THEN 'gerente'
 WHEN public.ces_is_staff() THEN COALESCE((SELECT CASE
   WHEN position='administrador' OR 'administrador'=ANY(extra_positions) THEN 'administrador'
   WHEN position='asistente' OR 'asistente'=ANY(extra_positions) THEN 'asistente'
   WHEN position='gestor_control' OR 'gestor_control'=ANY(extra_positions) THEN 'gestor_control'
   WHEN position='marketing' OR 'marketing'=ANY(extra_positions) THEN 'marketing'
   ELSE position END FROM public.staff_positions WHERE user_id=auth.uid()),'consultor')
 ELSE 'cliente' END $$;

CREATE OR REPLACE FUNCTION public.ces_set_extra_positions(p_user uuid, p_positions text[])
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE v_primary text; v_clean text[];
BEGIN
 IF NOT public.is_ces_admin() THEN RAISE EXCEPTION 'Manager required'; END IF;
 IF p_user = auth.uid() THEN RAISE EXCEPTION 'Cannot change your own role'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(COALESCE(p_positions,'{}')) x WHERE x NOT IN ('gerente','administrador','consultor','asistente','marketing','gestor_control')) THEN RAISE EXCEPTION 'Invalid role'; END IF;
 SELECT position INTO v_primary FROM public.staff_positions WHERE user_id=p_user;
 IF v_primary IS NULL THEN RAISE EXCEPTION 'Staff not found'; END IF;
 SELECT COALESCE(array_agg(DISTINCT x),'{}') INTO v_clean FROM unnest(COALESCE(p_positions,'{}')) x WHERE x <> v_primary;
 IF 'asistente' = ANY(v_clean) AND (SELECT country FROM public.staff_positions WHERE user_id=p_user) IS NULL THEN RAISE EXCEPTION 'Country required'; END IF;
 UPDATE public.staff_positions SET extra_positions=v_clean, updated_at=now() WHERE user_id=p_user;
 UPDATE public.user_roles SET role = CASE WHEN v_primary='gerente' OR 'gerente'=ANY(v_clean) THEN 'admin' ELSE 'staff' END WHERE user_id=p_user;
END $$;
REVOKE ALL ON FUNCTION public.ces_set_extra_positions(uuid, text[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ces_set_extra_positions(uuid, text[]) TO authenticated;
REVOKE ALL ON FUNCTION public.ces_has_position(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ces_has_position(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.ces_community_directory()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE v_trainer uuid; v_country text; BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
IF public.ces_is_staff() THEN RETURN jsonb_build_object('members',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',p.user_id,'name',p.display_name,'country',COALESCE(m.country,p.country),'trainerId',m.trainer_id,'phone',p.basics->>'phone','address',p.basics->>'address') ORDER BY p.display_name),'[]'::jsonb) FROM public.profiles p LEFT JOIN public.community_memberships m ON m.user_id=p.user_id WHERE NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=p.user_id AND r.role IN ('staff','admin')) AND (public.is_ces_admin() OR public.ces_sees_trainer(m.trainer_id))),'trainers',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',r.user_id,'name',COALESCE(p.display_name,'Entrenador'),'position',CASE WHEN r.role='admin' AND COALESCE(s.position,'gerente')='gerente' THEN 'gerente' ELSE COALESCE(s.position,'consultor') END,'extraPositions',COALESCE(to_jsonb(s.extra_positions),'[]'::jsonb),'country',s.country,'whatsapp',s.whatsapp,'lastActiveAt',p.last_active_at)),'[]'::jsonb) FROM public.user_roles r LEFT JOIN public.profiles p ON p.user_id=r.user_id LEFT JOIN public.staff_positions s ON s.user_id=r.user_id WHERE r.role IN ('staff','admin') AND public.ces_sees_trainer(r.user_id)),'position',public.ces_my_position(),'myCountry',(SELECT country FROM public.profiles WHERE user_id=auth.uid()));
END IF;
SELECT m.trainer_id, m.country INTO v_trainer, v_country FROM public.community_memberships m WHERE m.user_id=auth.uid();
IF v_trainer IS NULL THEN SELECT a.coach_id INTO v_trainer FROM public.client_coach_attributions a WHERE a.client_id=auth.uid(); END IF;
IF v_country IS NULL THEN SELECT country INTO v_country FROM public.profiles WHERE user_id=auth.uid(); END IF;
RETURN jsonb_build_object(
 'membership',(SELECT jsonb_build_object('country',m.country,'trainerId',m.trainer_id,'trainerName',COALESCE(p.display_name,'Entrenador')) FROM public.community_memberships m LEFT JOIN public.profiles p ON p.user_id=m.trainer_id WHERE m.user_id=auth.uid()),
 'myCountry',v_country,
 'coach',CASE WHEN v_trainer IS NULL THEN NULL ELSE (SELECT jsonb_build_object('id',v_trainer,'name',COALESCE((SELECT display_name FROM public.profiles WHERE user_id=v_trainer),'Entrenador'),'whatsapp',(SELECT whatsapp FROM public.staff_positions WHERE user_id=v_trainer))) END); END $function$;