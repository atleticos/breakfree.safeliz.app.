CREATE TABLE public.league_week_baselines (
  user_id uuid NOT NULL,
  week_start date NOT NULL,
  xp integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, week_start)
);
GRANT ALL ON public.league_week_baselines TO service_role;
ALTER TABLE public.league_week_baselines ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.ces_league_week_start() RETURNS date
LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT (now() AT TIME ZONE 'Europe/Madrid')::date - extract(dow FROM (now() AT TIME ZONE 'Europe/Madrid'))::int
$$;

CREATE OR REPLACE FUNCTION public.ces_league_snapshot() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.league_week_baselines(user_id, week_start, xp)
  SELECT user_id, public.ces_league_week_start(), COALESCE((progress->>'xp')::numeric,0)::int FROM public.profiles
  ON CONFLICT DO NOTHING
$$;
REVOKE EXECUTE ON FUNCTION public.ces_league_snapshot() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.ces_league() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ws date := public.ces_league_week_start(); result jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  PERFORM public.ces_league_snapshot();
  WITH scores AS (
    SELECT p.user_id, p.display_name AS name,
      COALESCE((p.progress->>'xp')::numeric,0)::int AS total,
      GREATEST(0, COALESCE((p.progress->>'xp')::numeric,0)::int - COALESCE(b.xp,0)) AS weekly
    FROM public.profiles p LEFT JOIN public.league_week_baselines b ON b.user_id=p.user_id AND b.week_start=ws
  ), w AS (SELECT *, rank() OVER (ORDER BY weekly DESC) r FROM scores),
     t AS (SELECT *, rank() OVER (ORDER BY total DESC) r FROM scores)
  SELECT jsonb_build_object(
    'resetsAt', ((ws + 7)::timestamp AT TIME ZONE 'Europe/Madrid'),
    'weekly', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id',user_id,'name',name,'xp',weekly,'rank',r) ORDER BY r, name),'[]') FROM (SELECT * FROM w ORDER BY r, name LIMIT 10) x),
    'overall', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id',user_id,'name',name,'xp',total,'rank',r) ORDER BY r, name),'[]') FROM (SELECT * FROM t ORDER BY r, name LIMIT 10) x),
    'meWeekly', (SELECT jsonb_build_object('id',user_id,'name',name,'xp',weekly,'rank',r) FROM w WHERE user_id=auth.uid()),
    'meOverall', (SELECT jsonb_build_object('id',user_id,'name',name,'xp',total,'rank',r) FROM t WHERE user_id=auth.uid())
  ) INTO result;
  RETURN result;
END $$;
REVOKE EXECUTE ON FUNCTION public.ces_league() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ces_league() TO authenticated;