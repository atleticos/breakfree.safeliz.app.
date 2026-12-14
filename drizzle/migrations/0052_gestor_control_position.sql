DO $$ DECLARE c text; BEGIN FOR c IN SELECT conname FROM pg_constraint WHERE conrelid='public.staff_positions'::regclass AND contype='c' AND pg_get_constraintdef(oid) ILIKE '%position%' LOOP EXECUTE format('ALTER TABLE public.staff_positions DROP CONSTRAINT %I', c); END LOOP; END $$;
ALTER TABLE public.staff_positions ADD CONSTRAINT staff_positions_position_check CHECK (position IN ('gerente','administrador','consultor','asistente','marketing','comercial','gestor_control'));
CREATE OR REPLACE FUNCTION public.ces_is_controller() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT EXISTS(SELECT 1 FROM public.staff_positions WHERE user_id=auth.uid() AND position='gestor_control') $$;
CREATE OR REPLACE FUNCTION public.ces_sees_trainer(p_trainer uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
SELECT public.ces_sees_all() OR public.ces_is_controller() OR p_trainer = auth.uid() OR EXISTS(
  SELECT 1 FROM public.staff_positions me JOIN public.staff_positions them ON them.country = me.country
  WHERE me.user_id = auth.uid() AND me.position = 'asistente' AND me.country IS NOT NULL AND them.user_id = p_trainer AND them.position = 'consultor') $$;
CREATE OR REPLACE FUNCTION public.ces_set_position(p_user uuid, p_position text, p_country text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
 IF NOT public.is_ces_admin() THEN RAISE EXCEPTION 'Manager required'; END IF;
 IF p_user = auth.uid() AND p_position IS DISTINCT FROM 'gerente' THEN RAISE EXCEPTION 'Cannot change your own role'; END IF;
 IF p_position IS NULL OR p_position NOT IN ('gerente','administrador','consultor','asistente','marketing','comercial','gestor_control') THEN RAISE EXCEPTION 'Invalid role'; END IF;
 IF p_position='asistente' AND p_country IS NULL THEN RAISE EXCEPTION 'Country required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Staff not found'; END IF;
 UPDATE public.user_roles SET role = CASE WHEN p_position='gerente' THEN 'admin' ELSE 'staff' END WHERE user_id=p_user;
 INSERT INTO public.staff_positions(user_id,position,country) VALUES(p_user,p_position,p_country)
 ON CONFLICT(user_id) DO UPDATE SET position=excluded.position,country=excluded.country,updated_at=now();
END $function$;