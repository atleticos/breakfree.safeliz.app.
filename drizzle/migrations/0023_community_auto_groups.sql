ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS country text;
ALTER TABLE public.staff_positions ADD COLUMN IF NOT EXISTS whatsapp text;
ALTER TABLE public.community_posts ADD COLUMN IF NOT EXISTS image_path text;
ALTER TABLE public.community_comments ADD COLUMN IF NOT EXISTS image_path text;

UPDATE public.profiles p SET country = COALESCE((SELECT m.country FROM public.community_memberships m WHERE m.user_id=p.user_id), CASE WHEN p.basics->>'country' ~ '^[A-Z]{2}$' THEN p.basics->>'country' END) WHERE p.country IS NULL;
UPDATE public.staff_positions s SET whatsapp = NULLIF(trim(p.basics->>'phone'),'') FROM public.profiles p WHERE p.user_id=s.user_id AND s.whatsapp IS NULL;

CREATE OR REPLACE FUNCTION public.ces_guard_profile_country()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
 IF NEW.country IS NOT DISTINCT FROM OLD.country THEN RETURN NEW; END IF;
 IF NEW.country IS NOT NULL AND NEW.country !~ '^[A-Z]{2}$' THEN RAISE EXCEPTION 'Invalid country'; END IF;
 IF auth.uid() IS NOT NULL AND OLD.country IS NOT NULL AND NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Country already set'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER ces_guard_profile_country BEFORE UPDATE OF country ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.ces_guard_profile_country();

CREATE OR REPLACE FUNCTION public.ces_can_read_country(c text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT c IS NULL OR public.ces_is_staff() OR EXISTS(SELECT 1 FROM public.community_memberships WHERE user_id=auth.uid() AND country=c) OR EXISTS(SELECT 1 FROM public.profiles WHERE user_id=auth.uid() AND country=c) $$;

CREATE OR REPLACE FUNCTION public.ces_set_whatsapp(p_user uuid, p_phone text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE target_country text;
BEGIN
 IF auth.uid() IS NULL OR NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
 IF p_phone IS NULL OR trim(p_phone) !~ '^\+?[0-9 ()-]{6,24}$' THEN RAISE EXCEPTION 'Invalid phone'; END IF;
 SELECT country INTO target_country FROM public.staff_positions WHERE user_id=p_user;
 IF NOT (p_user=auth.uid() OR public.ces_sees_all() OR (public.ces_my_position()='asistente' AND public.ces_my_country() IS NOT NULL AND target_country=public.ces_my_country())) THEN RAISE EXCEPTION 'Not permitted'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND role IN ('staff','admin')) THEN RAISE EXCEPTION 'Staff not found'; END IF;
 INSERT INTO public.staff_positions(user_id,position,country,whatsapp) VALUES(p_user,CASE WHEN public.ces_is_trainer(p_user) AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND role='admin') THEN 'gerente' ELSE 'consultor' END,NULL,trim(p_phone))
 ON CONFLICT(user_id) DO UPDATE SET whatsapp=excluded.whatsapp, updated_at=now();
END $$;
GRANT EXECUTE ON FUNCTION public.ces_set_whatsapp(uuid,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.ces_community_directory()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE v_trainer uuid; v_country text; BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
IF public.ces_is_staff() THEN RETURN jsonb_build_object('members',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',p.user_id,'name',p.display_name,'country',COALESCE(m.country,p.country),'trainerId',m.trainer_id,'phone',p.basics->>'phone','address',p.basics->>'address') ORDER BY p.display_name),'[]'::jsonb) FROM public.profiles p LEFT JOIN public.community_memberships m ON m.user_id=p.user_id WHERE NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=p.user_id AND r.role IN ('staff','admin')) AND (public.is_ces_admin() OR public.ces_sees_trainer(m.trainer_id))),'trainers',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',r.user_id,'name',COALESCE(p.display_name,'Entrenador'),'position',CASE WHEN r.role='admin' THEN 'gerente' ELSE COALESCE(s.position,'consultor') END,'country',s.country,'whatsapp',s.whatsapp)),'[]'::jsonb) FROM public.user_roles r LEFT JOIN public.profiles p ON p.user_id=r.user_id LEFT JOIN public.staff_positions s ON s.user_id=r.user_id WHERE r.role IN ('staff','admin') AND public.ces_sees_trainer(r.user_id)),'position',public.ces_my_position(),'myCountry',(SELECT country FROM public.profiles WHERE user_id=auth.uid()));
END IF;
SELECT m.trainer_id, m.country INTO v_trainer, v_country FROM public.community_memberships m WHERE m.user_id=auth.uid();
IF v_trainer IS NULL THEN SELECT a.coach_id INTO v_trainer FROM public.client_coach_attributions a WHERE a.client_id=auth.uid(); END IF;
IF v_country IS NULL THEN SELECT country INTO v_country FROM public.profiles WHERE user_id=auth.uid(); END IF;
RETURN jsonb_build_object(
 'membership',(SELECT jsonb_build_object('country',m.country,'trainerId',m.trainer_id,'trainerName',COALESCE(p.display_name,'Entrenador')) FROM public.community_memberships m LEFT JOIN public.profiles p ON p.user_id=m.trainer_id WHERE m.user_id=auth.uid()),
 'myCountry',v_country,
 'coach',CASE WHEN v_trainer IS NULL THEN NULL ELSE (SELECT jsonb_build_object('id',v_trainer,'name',COALESCE((SELECT display_name FROM public.profiles WHERE user_id=v_trainer),'Entrenador'),'whatsapp',(SELECT whatsapp FROM public.staff_positions WHERE user_id=v_trainer))) END); END $function$;

CREATE POLICY "community images upload own" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='community-images' AND (storage.foldername(name))[1]=auth.uid()::text);
CREATE POLICY "community images read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='community-images');
CREATE POLICY "community images delete own" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='community-images' AND (storage.foldername(name))[1]=auth.uid()::text);