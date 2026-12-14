CREATE OR REPLACE FUNCTION public.ces_can_edit_group(p_key text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$ SELECT auth.uid() IS NOT NULL AND public.is_ces_admin() AND (p_key='international' OR p_key ~ '^country:[A-Z]{2}$' OR p_key ~ '^trainer:[0-9a-f-]{36}$') $function$;

CREATE OR REPLACE FUNCTION public.ces_assign_community(p_member uuid, p_country text, p_trainer uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE v_country text; BEGIN
IF NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
IF NOT public.is_ces_admin() AND p_trainer<>auth.uid() THEN RAISE EXCEPTION 'Assign yourself as trainer'; END IF;
IF NOT public.is_ces_admin() AND EXISTS(SELECT 1 FROM public.community_memberships WHERE user_id=p_member AND trainer_id<>auth.uid()) THEN RAISE EXCEPTION 'Member belongs to another trainer'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE user_id=p_member) OR EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_member AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Member not found'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_trainer AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Trainer not found'; END IF;
SELECT country INTO v_country FROM public.staff_positions WHERE user_id=p_trainer;
v_country := COALESCE(v_country, p_country);
INSERT INTO public.community_memberships(user_id,country,trainer_id,assigned_by) VALUES(p_member,v_country,p_trainer,auth.uid()) ON CONFLICT(user_id) DO UPDATE SET country=excluded.country,trainer_id=excluded.trainer_id,assigned_by=auth.uid(),updated_at=now();
INSERT INTO public.client_coach_attributions(client_id,coach_id,source) VALUES(p_member,p_trainer,'staff_assignment') ON CONFLICT(client_id) DO NOTHING;
END $function$;

CREATE OR REPLACE FUNCTION public.ces_claim_referral(p_code text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); normalized text := upper(trim(p_code)); coach uuid; v_country text; existing public.client_coach_attributions%ROWTYPE;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO existing FROM public.client_coach_attributions WHERE client_id = uid;
  IF FOUND THEN RETURN jsonb_build_object('coachId', existing.coach_id, 'attributed', false); END IF;
  SELECT r.coach_id INTO coach FROM public.coach_referral_codes r JOIN public.user_roles u ON u.user_id=r.coach_id WHERE r.code=normalized AND r.active AND u.role IN ('staff','admin');
  IF coach IS NULL OR coach = uid THEN RAISE EXCEPTION 'Invalid referral code'; END IF;
  INSERT INTO public.client_coach_attributions(client_id,coach_id,referral_code,source) VALUES(uid,coach,normalized,'referral') ON CONFLICT(client_id) DO NOTHING;
  SELECT country INTO v_country FROM public.staff_positions WHERE user_id=coach;
  IF v_country IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=uid AND role IN ('staff','admin')) THEN
    INSERT INTO public.community_memberships(user_id,country,trainer_id,assigned_by) VALUES(uid,v_country,coach,coach) ON CONFLICT(user_id) DO NOTHING;
  END IF;
  RETURN jsonb_build_object('coachId', coach, 'attributed', true);
END $function$;