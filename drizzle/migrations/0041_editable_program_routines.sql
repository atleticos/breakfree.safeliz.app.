ALTER TABLE public.workout_plans ADD COLUMN IF NOT EXISTS replaces text;
CREATE UNIQUE INDEX IF NOT EXISTS workout_plans_replaces_key ON public.workout_plans(replaces) WHERE replaces IS NOT NULL;