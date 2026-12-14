CREATE OR REPLACE FUNCTION public.ces_sees_all() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT public.is_ces_admin() OR EXISTS(SELECT 1 FROM public.staff_positions WHERE user_id=auth.uid() AND position IN ('administrador','gerente')) $$;
CREATE OR REPLACE FUNCTION public.ces_is_support() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT public.ces_sees_all() OR EXISTS(SELECT 1 FROM public.support_agents a JOIN public.user_roles r ON r.user_id=a.user_id WHERE a.user_id=auth.uid() AND r.role IN ('staff','admin')) $$;
CREATE OR REPLACE FUNCTION public.ces_assign_community(p_member uuid, p_country text, p_trainer uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE v_country text; BEGIN
IF NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
IF NOT public.ces_sees_all() AND p_trainer<>auth.uid() THEN RAISE EXCEPTION 'Assign yourself as trainer'; END IF;
IF NOT public.ces_sees_all() AND EXISTS(SELECT 1 FROM public.community_memberships WHERE user_id=p_member AND trainer_id<>auth.uid()) THEN RAISE EXCEPTION 'Member belongs to another trainer'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE user_id=p_member) OR EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_member AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Member not found'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_trainer AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Trainer not found'; END IF;
SELECT country INTO v_country FROM public.staff_positions WHERE user_id=p_trainer;
v_country := COALESCE(v_country, p_country);
INSERT INTO public.community_memberships(user_id,country,trainer_id,assigned_by) VALUES(p_member,v_country,p_trainer,auth.uid()) ON CONFLICT(user_id) DO UPDATE SET country=excluded.country,trainer_id=excluded.trainer_id,assigned_by=auth.uid(),updated_at=now();
INSERT INTO public.client_coach_attributions(client_id,coach_id,source) VALUES(p_member,p_trainer,'staff_assignment') ON CONFLICT(client_id) DO NOTHING;
END $function$;