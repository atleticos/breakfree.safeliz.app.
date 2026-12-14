CREATE OR REPLACE FUNCTION public.ces_week_complete(p_progress jsonb,p_week integer) RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE d integer; r jsonb; indexes integer[]; i integer; s integer;
BEGIN
 FOR d IN 1..7 LOOP
  r:=p_progress->'days'->('w'||p_week||'-d'||d);
  IF r IS NULL OR r->>'dayComplete' IS DISTINCT FROM 'true' THEN RETURN false; END IF;
  IF COALESCE((r->>'water')::numeric,0)<8 OR COALESCE((r->>'fruit')::numeric,0)<3 OR COALESCE((r->>'sleep')::numeric,0)<=0 THEN RETURN false; END IF;
  IF COALESCE(r->>'rest','false') <> 'true' THEN
   indexes:=CASE r->>'routine' WHEN 'upper' THEN ARRAY[1] WHEN 'lower' THEN ARRAY[0,2] ELSE ARRAY[0,1,2] END;
   IF jsonb_typeof(r->'completed') IS DISTINCT FROM 'array' THEN RETURN false; END IF;
   FOREACH i IN ARRAY indexes LOOP
    FOR s IN 1..3 LOOP
     IF NOT (r->'completed' @> jsonb_build_array(i||'-'||s)) THEN RETURN false; END IF;
    END LOOP;
   END LOOP;
  END IF;
 END LOOP;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.ces_week_complete(jsonb,integer) FROM PUBLIC;
CREATE OR REPLACE FUNCTION public.ces_validate_week_progress() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE k text; w integer; allowed integer;
BEGIN
 IF auth.uid() IS NULL THEN RETURN NEW; END IF;
 IF NEW.user_id<>auth.uid() THEN RAISE EXCEPTION 'Cannot write another account'; END IF;
 IF TG_OP='UPDATE' THEN
  IF NEW.progress IS NOT DISTINCT FROM OLD.progress THEN RETURN NEW; END IF;
 END IF;
 PERFORM public.ces_program_access();
 SELECT max(week) INTO allowed FROM public.program_week_access WHERE user_id=NEW.user_id;
 FOR k IN SELECT jsonb_object_keys(COALESCE(NEW.progress->'days','{}'::jsonb)) LOOP
  IF k !~ '^w([1-9]|10)-d[1-7]$' THEN RAISE EXCEPTION 'Invalid program day'; END IF;
  w:=substring(k from '^w([0-9]+)')::integer;
  IF w>COALESCE(allowed,1) THEN
   IF TG_OP='INSERT' THEN RAISE EXCEPTION 'Program week is locked'; END IF;
   IF (NEW.progress->'days'->k) IS DISTINCT FROM (OLD.progress->'days'->k) THEN RAISE EXCEPTION 'Program week is locked'; END IF;
  END IF;
 END LOOP;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.ces_validate_week_progress() FROM PUBLIC;
CREATE TRIGGER ces_validate_week_progress_insert BEFORE INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.ces_validate_week_progress();