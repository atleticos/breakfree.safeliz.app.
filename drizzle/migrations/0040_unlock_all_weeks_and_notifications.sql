CREATE OR REPLACE FUNCTION public.ces_validate_week_progress()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE k text;
BEGIN
 IF auth.uid() IS NULL THEN RETURN NEW; END IF;
 IF NEW.user_id<>auth.uid() THEN RAISE EXCEPTION 'Cannot write another account'; END IF;
 IF TG_OP='UPDATE' AND NEW.progress IS NOT DISTINCT FROM OLD.progress THEN RETURN NEW; END IF;
 FOR k IN SELECT jsonb_object_keys(COALESCE(NEW.progress->'days','{}'::jsonb)) LOOP
  IF k !~ '^w([1-9]|10)-d[1-7]$' THEN RAISE EXCEPTION 'Invalid program day'; END IF;
 END LOOP;
 RETURN NEW;
END $function$;

CREATE TABLE public.custom_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  send_time text NOT NULL DEFAULT '09:00',
  weekdays integer[] NOT NULL DEFAULT '{0,1,2,3,4,5,6}',
  audience text NOT NULL DEFAULT 'all',
  active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_notifications TO authenticated;
GRANT ALL ON public.custom_notifications TO service_role;
ALTER TABLE public.custom_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in read notifications" ON public.custom_notifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers insert notifications" ON public.custom_notifications FOR INSERT TO authenticated WITH CHECK (public.ces_sees_all());
CREATE POLICY "Managers update notifications" ON public.custom_notifications FOR UPDATE TO authenticated USING (public.ces_sees_all()) WITH CHECK (public.ces_sees_all());
CREATE POLICY "Managers delete notifications" ON public.custom_notifications FOR DELETE TO authenticated USING (public.ces_sees_all());