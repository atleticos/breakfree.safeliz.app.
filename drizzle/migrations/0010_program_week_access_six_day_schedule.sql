CREATE OR REPLACE FUNCTION public.ces_program_access()
 RETURNS SETOF public.program_week_access
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE uid uuid:=auth.uid(); p jsonb; w integer; a public.program_week_access%ROWTYPE;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,0));
 INSERT INTO public.program_week_access(user_id,week) VALUES(uid,1) ON CONFLICT DO NOTHING;
 SELECT progress INTO p FROM public.profiles WHERE user_id=uid;
 FOR w IN 1..10 LOOP
  SELECT * INTO a FROM public.program_week_access WHERE user_id=uid AND week=w;
  EXIT WHEN NOT FOUND;
  IF a.completed_at IS NULL AND public.ces_week_complete(p,w) THEN
   UPDATE public.program_week_access SET completed_at=now() WHERE user_id=uid AND week=w;
  END IF;
  IF w<10 AND now()>=a.available_at+interval '6 days' THEN
   INSERT INTO public.program_week_access(user_id,week,available_at) VALUES(uid,w+1,a.available_at+interval '6 days') ON CONFLICT DO NOTHING;
  ELSE EXIT;
  END IF;
 END LOOP;
 RETURN QUERY SELECT * FROM public.program_week_access WHERE user_id=uid ORDER BY week;
END $function$;
REVOKE ALL ON FUNCTION public.ces_program_access() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ces_program_access() TO authenticated, service_role;