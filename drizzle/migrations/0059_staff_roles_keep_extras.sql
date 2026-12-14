CREATE OR REPLACE FUNCTION public.ces_set_position(p_user uuid, p_position text, p_country text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_extra text[];
BEGIN
 IF NOT public.is_ces_admin() THEN RAISE EXCEPTION 'Manager required'; END IF;
 IF p_user = auth.uid() AND p_position IS DISTINCT FROM 'gerente' THEN RAISE EXCEPTION 'Cannot change your own role'; END IF;
 IF p_position IS NULL OR p_position NOT IN ('gerente','administrador','consultor','asistente','marketing','comercial','gestor_control') THEN RAISE EXCEPTION 'Invalid role'; END IF;
 IF p_position='asistente' AND p_country IS NULL THEN RAISE EXCEPTION 'Country required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Staff not found'; END IF;
 SELECT COALESCE(array_remove(extra_positions, p_position),'{}') INTO v_extra FROM public.staff_positions WHERE user_id=p_user;
 v_extra := COALESCE(v_extra,'{}');
 IF 'asistente' = ANY(v_extra) AND p_country IS NULL THEN RAISE EXCEPTION 'Country required'; END IF;
 UPDATE public.user_roles SET role = CASE WHEN p_position='gerente' OR 'gerente'=ANY(v_extra) THEN 'admin' ELSE 'staff' END WHERE user_id=p_user;
 INSERT INTO public.staff_positions(user_id,position,country,extra_positions) VALUES(p_user,p_position,p_country,v_extra)
 ON CONFLICT(user_id) DO UPDATE SET position=excluded.position,country=excluded.country,extra_positions=excluded.extra_positions,updated_at=now();
END $function$;

CREATE OR REPLACE FUNCTION public.ces_my_position()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
SELECT CASE WHEN public.is_ces_admin() OR public.ces_has_position(auth.uid(),'gerente') THEN 'gerente'
 WHEN public.ces_is_staff() THEN COALESCE((SELECT CASE
   WHEN position='gestor_control' THEN 'gestor_control'
   WHEN position='administrador' OR 'administrador'=ANY(extra_positions) THEN 'administrador'
   WHEN position='asistente' OR 'asistente'=ANY(extra_positions) THEN 'asistente'
   WHEN 'gestor_control'=ANY(extra_positions) THEN 'gestor_control'
   WHEN position='marketing' OR 'marketing'=ANY(extra_positions) THEN 'marketing'
   ELSE position END FROM public.staff_positions WHERE user_id=auth.uid()),'consultor')
 ELSE 'cliente' END $function$;