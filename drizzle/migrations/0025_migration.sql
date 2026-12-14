CREATE TABLE public.cardio_sessions(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 day_key text,
 activity text NOT NULL DEFAULT 'run',
 started_at timestamptz NOT NULL,
 duration_s integer NOT NULL CHECK (duration_s BETWEEN 0 AND 86400),
 distance_m numeric NOT NULL DEFAULT 0 CHECK (distance_m >= 0),
 elevation_gain_m numeric NOT NULL DEFAULT 0,
 calories integer NOT NULL DEFAULT 0,
 route jsonb NOT NULL DEFAULT '[]'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, DELETE ON public.cardio_sessions TO authenticated;
GRANT ALL ON public.cardio_sessions TO service_role;
ALTER TABLE public.cardio_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own cardio read" ON public.cardio_sessions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own cardio insert" ON public.cardio_sessions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "own cardio delete" ON public.cardio_sessions FOR DELETE TO authenticated USING (user_id = auth.uid());