CREATE TABLE IF NOT EXISTS public.program_week_access (
  user_id uuid NOT NULL,
  week integer NOT NULL CHECK (week BETWEEN 1 AND 10),
  available_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  PRIMARY KEY(user_id, week)
);

GRANT SELECT ON public.program_week_access TO authenticated;
GRANT ALL ON public.program_week_access TO service_role;
ALTER TABLE public.program_week_access ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Read own week access') THEN
    CREATE POLICY "Read own week access" ON public.program_week_access FOR SELECT TO authenticated USING (user_id = auth.uid());
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.ces_week_complete(p_progress jsonb, p_week integer) 
RETURNS boolean LANGUAGE plpgsql STABLE SET search_path=public AS $$
DECLARE d integer; r jsonb; needed integer;
BEGIN
 FOR d IN 1..7 LOOP
  r := p_progress->'days'->('w'||p_week||'-d'||d);
  IF r IS NULL OR r->>'dayComplete' IS DISTINCT FROM 'true' THEN RETURN false; END IF;
  IF COALESCE((r->>'water')::numeric,0)<8 OR COALESCE((r->>'fruit')::numeric,0)<3 OR COALESCE((r->>'sleep')::numeric,0)<=0 THEN RETURN false; END IF;
  IF COALESCE(r->>'rest','false') <> 'true' THEN
   needed := CASE r->>'routine' WHEN 'upper' THEN 3 WHEN 'lower' THEN 6 ELSE 9 END;
   IF jsonb_typeof(r->'completed') IS DISTINCT FROM 'array' OR jsonb_array_length(r->'completed') < needed THEN RETURN false; END IF;
  END IF;
 END LOOP;
 RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.ces_week_complete(jsonb, integer) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.ces_program_access() 
RETURNS SETOF public.program_week_access LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE 
  uid uuid := auth.uid(); 
  p jsonb; 
  w integer; 
  a public.program_week_access%ROWTYPE;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text, 0));
 
 -- Ensure Week 1 exists
 INSERT INTO public.program_week_access(user_id, week) 
 VALUES (uid, 1) 
 ON CONFLICT (user_id, week) DO NOTHING;
 
 SELECT progress INTO p FROM public.profiles WHERE user_id = uid;
 
 FOR w IN 1..10 LOOP
  SELECT * INTO a FROM public.program_week_access WHERE user_id = uid AND week = w;
  EXIT WHEN NOT FOUND;
  
  -- Mark completion if not already marked
  IF a.completed_at IS NULL AND public.ces_week_complete(p, w) THEN
   UPDATE public.program_week_access SET completed_at = now() WHERE user_id = uid AND week = w;
   a.completed_at := now();
  END IF;
  
  -- Logic for next week unlocking: 7 days after previous started OR when finished
  IF w < 10 AND (a.completed_at IS NOT NULL OR now() >= a.available_at + interval '7 days') THEN
   INSERT INTO public.program_week_access(user_id, week, available_at) 
   VALUES (
     uid, 
     w + 1, 
     LEAST(COALESCE(a.completed_at, a.available_at + interval '7 days'), a.available_at + interval '7 days')
   ) 
   ON CONFLICT (user_id, week) DO NOTHING;
  ELSE 
   EXIT;
  END IF;
 END LOOP;
 
 RETURN QUERY SELECT * FROM public.program_week_access WHERE user_id = uid ORDER BY week;
END $$;

REVOKE ALL ON FUNCTION public.ces_program_access() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ces_program_access() TO authenticated;

CREATE OR REPLACE FUNCTION public.ces_validate_week_progress() 
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE 
  k text; 
  w integer; 
  allowed integer;
  uid uuid := COALESCE(NEW.user_id, auth.uid());
BEGIN
 -- Check for auth and changes
 IF uid IS NULL THEN RETURN NEW; END IF;
 IF TG_OP = 'UPDATE' AND NEW.progress IS NOT DISTINCT FROM OLD.progress THEN RETURN NEW; END IF;
 
 -- Sync access state
 PERFORM public.ces_program_access();
 SELECT max(week) INTO allowed FROM public.program_week_access WHERE user_id = uid;
 
 -- Validate every day in progress
 FOR k IN SELECT jsonb_object_keys(COALESCE(NEW.progress->'days', '{}'::jsonb)) LOOP
  IF k !~ '^w([1-9]|10)-d[1-7]$' THEN CONTINUE; END IF; -- Skip non-day keys
  w := (substring(k from '^w([0-9]+)'))::integer;
  
  IF w > COALESCE(allowed, 1) THEN
   -- Block if new data for a locked week
   IF TG_OP = 'INSERT' OR (NEW.progress->'days'->k) IS DISTINCT FROM (OLD.progress->'days'->k) THEN
    RAISE EXCEPTION 'La semana % aún está bloqueada', w;
   END IF;
  END IF;
 END LOOP;
 
 RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION public.ces_validate_week_progress() FROM PUBLIC;

DROP TRIGGER IF EXISTS ces_validate_week_progress ON public.profiles;
CREATE TRIGGER ces_validate_week_progress 
BEFORE INSERT OR UPDATE OF progress ON public.profiles 
FOR EACH ROW EXECUTE FUNCTION public.ces_validate_week_progress();
