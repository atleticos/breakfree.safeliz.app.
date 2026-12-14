CREATE OR REPLACE FUNCTION public.ces_assign_community(p_member uuid, p_country text, p_trainer uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ BEGIN
IF NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
IF NOT public.is_ces_admin() AND p_trainer<>auth.uid() THEN RAISE EXCEPTION 'Assign yourself as trainer'; END IF;
IF NOT public.is_ces_admin() AND EXISTS(SELECT 1 FROM public.community_memberships WHERE user_id=p_member AND trainer_id<>auth.uid()) THEN RAISE EXCEPTION 'Member belongs to another trainer'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE user_id=p_member) OR EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_member AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Member not found'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_trainer AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Trainer not found'; END IF;
INSERT INTO public.community_memberships(user_id,country,trainer_id,assigned_by) VALUES(p_member,p_country,p_trainer,auth.uid()) ON CONFLICT(user_id) DO UPDATE SET country=excluded.country,trainer_id=excluded.trainer_id,assigned_by=auth.uid(),updated_at=now();
INSERT INTO public.client_coach_attributions(client_id,coach_id,source) VALUES(p_member,p_trainer,'staff_assignment') ON CONFLICT(client_id) DO NOTHING;
END $function$;
