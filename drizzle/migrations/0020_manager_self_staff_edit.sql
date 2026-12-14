CREATE OR REPLACE FUNCTION public.ces_set_position(p_user uuid, p_position text, p_country text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
 IF NOT public.is_ces_admin() THEN RAISE EXCEPTION 'Manager required'; END IF;
 IF p_user = auth.uid() AND p_position IS DISTINCT FROM 'gerente' THEN RAISE EXCEPTION 'Cannot change your own role'; END IF;
 IF p_position IS NULL OR p_position NOT IN ('gerente','administrador','consultor','asistente','marketing','comercial') THEN RAISE EXCEPTION 'Invalid role'; END IF;
 IF p_position='asistente' AND p_country IS NULL THEN RAISE EXCEPTION 'Country required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Staff not found'; END IF;
 UPDATE public.user_roles SET role = CASE WHEN p_position='gerente' THEN 'admin' ELSE 'staff' END WHERE user_id=p_user;
 INSERT INTO public.staff_positions(user_id,position,country) VALUES(p_user,p_position,p_country)
 ON CONFLICT(user_id) DO UPDATE SET position=excluded.position,country=excluded.country,updated_at=now();
END $function$;