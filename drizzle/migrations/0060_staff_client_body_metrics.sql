CREATE OR REPLACE FUNCTION public.ces_can_edit_client_metrics(p_member uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
 SELECT auth.uid() IS NOT NULL
 AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_member AND role IN ('admin','staff'))
 AND (public.ces_sees_all() OR (public.ces_is_staff() AND EXISTS (
 SELECT 1 FROM public.community_memberships m
 JOIN public.staff_positions me ON me.user_id=auth.uid()
 LEFT JOIN public.staff_positions trainer ON trainer.user_id=m.trainer_id
 WHERE m.user_id=p_member AND (
  (m.trainer_id=auth.uid() AND (me.position='consultor' OR 'consultor'=ANY(me.extra_positions)))
  OR ((me.position='asistente' OR 'asistente'=ANY(me.extra_positions)) AND me.country IS NOT NULL AND me.country=trainer.country AND (trainer.position='consultor' OR 'consultor'=ANY(trainer.extra_positions)))
 ))));
$$;
REVOKE ALL ON FUNCTION public.ces_can_edit_client_metrics(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ces_can_edit_client_metrics(uuid) TO authenticated, service_role;
ALTER POLICY "own metric read" ON public.body_metric_entries USING (user_id=auth.uid() OR public.ces_can_edit_client_metrics(user_id));
ALTER POLICY "own metric insert" ON public.body_metric_entries WITH CHECK (user_id=auth.uid() OR public.ces_can_edit_client_metrics(user_id));
GRANT UPDATE ON public.body_metric_entries TO authenticated;
CREATE POLICY "staff metric update" ON public.body_metric_entries FOR UPDATE TO authenticated USING (public.ces_can_edit_client_metrics(user_id)) WITH CHECK (public.ces_can_edit_client_metrics(user_id));

CREATE OR REPLACE FUNCTION public.ces_save_client_metrics(p_member uuid, p_date date, p_entries jsonb)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE item jsonb; entry_id uuid; v numeric; v2 numeric; metric_key text;
BEGIN
 IF NOT public.ces_can_edit_client_metrics(p_member) THEN RAISE EXCEPTION 'No tienes permiso para editar este progreso.'; END IF;
 IF p_date IS NULL OR jsonb_typeof(p_entries) IS DISTINCT FROM 'array' OR jsonb_array_length(p_entries) NOT BETWEEN 1 AND 10 THEN RAISE EXCEPTION 'Mediciones no válidas.'; END IF;
 IF (SELECT count(DISTINCT x->>'metric') FROM jsonb_array_elements(p_entries) x) <> jsonb_array_length(p_entries) THEN RAISE EXCEPTION 'Métrica repetida.'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_member::text || p_date::text, 0));
 FOR item IN SELECT * FROM jsonb_array_elements(p_entries) LOOP
  metric_key := item->>'metric'; v := (item->>'value')::numeric; v2 := (item->>'value2')::numeric;
  IF metric_key IS NULL OR metric_key NOT IN ('bmr','weight','body_fat','visceral_fat','muscle_mass','waist','blood_pressure','heart_rate','bmi','metabolic_age') OR v IS NULL OR v NOT BETWEEN -9999.999 AND 99999.999 OR (v2 IS NOT NULL AND v2 NOT BETWEEN -9999.999 AND 99999.999) OR (metric_key='blood_pressure' AND v2 IS NULL) THEN RAISE EXCEPTION 'Métrica no válida.'; END IF;
  SELECT id INTO entry_id FROM public.body_metric_entries WHERE user_id=p_member AND metric=metric_key AND measured_on=p_date ORDER BY created_at DESC, id DESC LIMIT 1;
  IF entry_id IS NULL THEN
   INSERT INTO public.body_metric_entries(user_id,metric,value,value2,measured_on) VALUES(p_member,metric_key,v,v2,p_date);
  ELSE
   UPDATE public.body_metric_entries SET value=v,value2=v2 WHERE id=entry_id AND user_id=p_member;
  END IF;
 END LOOP;
END;
$$;
REVOKE ALL ON FUNCTION public.ces_save_client_metrics(uuid,date,jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ces_save_client_metrics(uuid,date,jsonb) TO authenticated;