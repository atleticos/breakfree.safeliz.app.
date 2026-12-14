CREATE OR REPLACE FUNCTION public.ces_community_directory()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE v_trainer uuid; v_country text; BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
IF public.ces_is_staff() THEN RETURN jsonb_build_object('members',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',p.user_id,'name',p.display_name,'country',COALESCE(m.country,p.country),'trainerId',m.trainer_id,'phone',p.basics->>'phone','address',p.basics->>'address') ORDER BY p.display_name),'[]'::jsonb) FROM public.profiles p LEFT JOIN public.community_memberships m ON m.user_id=p.user_id WHERE NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=p.user_id AND r.role IN ('staff','admin')) AND (public.is_ces_admin() OR public.ces_sees_trainer(m.trainer_id))),'trainers',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',r.user_id,'name',COALESCE(p.display_name,'Entrenador'),'position',CASE WHEN r.role='admin' THEN 'gerente' ELSE COALESCE(s.position,'consultor') END,'country',s.country,'whatsapp',s.whatsapp,'lastActiveAt',p.last_active_at)),'[]'::jsonb) FROM public.user_roles r LEFT JOIN public.profiles p ON p.user_id=r.user_id LEFT JOIN public.staff_positions s ON s.user_id=r.user_id WHERE r.role IN ('staff','admin') AND public.ces_sees_trainer(r.user_id)),'position',public.ces_my_position(),'myCountry',(SELECT country FROM public.profiles WHERE user_id=auth.uid()));
END IF;
SELECT m.trainer_id, m.country INTO v_trainer, v_country FROM public.community_memberships m WHERE m.user_id=auth.uid();
IF v_trainer IS NULL THEN SELECT a.coach_id INTO v_trainer FROM public.client_coach_attributions a WHERE a.client_id=auth.uid(); END IF;
IF v_country IS NULL THEN SELECT country INTO v_country FROM public.profiles WHERE user_id=auth.uid(); END IF;
RETURN jsonb_build_object(
 'membership',(SELECT jsonb_build_object('country',m.country,'trainerId',m.trainer_id,'trainerName',COALESCE(p.display_name,'Entrenador')) FROM public.community_memberships m LEFT JOIN public.profiles p ON p.user_id=m.trainer_id WHERE m.user_id=auth.uid()),
 'myCountry',v_country,
 'coach',CASE WHEN v_trainer IS NULL THEN NULL ELSE (SELECT jsonb_build_object('id',v_trainer,'name',COALESCE((SELECT display_name FROM public.profiles WHERE user_id=v_trainer),'Entrenador'),'whatsapp',(SELECT whatsapp FROM public.staff_positions WHERE user_id=v_trainer))) END); END $function$;