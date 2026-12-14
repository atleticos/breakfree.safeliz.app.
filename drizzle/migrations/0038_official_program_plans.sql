ALTER TABLE public.workout_plans ADD COLUMN IF NOT EXISTS program_week integer;
UPDATE public.workout_plans SET program_week = substring(title from '^Semana ([0-9]+) · Nivel')::int WHERE title ~ '^Semana [0-9]+ · Nivel .* · Break Free$';
CREATE POLICY plans_program_read ON public.workout_plans FOR SELECT TO authenticated USING (program_week IS NOT NULL);