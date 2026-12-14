CREATE TABLE public.workout_plans(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
 description text NOT NULL DEFAULT '',
 days integer NOT NULL DEFAULT 3 CHECK (days BETWEEN 1 AND 7),
 goal text NOT NULL DEFAULT 'Salud',
 level text NOT NULL DEFAULT 'Principiante',
 exercises jsonb NOT NULL DEFAULT '[]'::jsonb,
 created_by uuid NOT NULL DEFAULT auth.uid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.workout_plan_assignments(
 plan_id uuid NOT NULL REFERENCES public.workout_plans(id) ON DELETE CASCADE,
 member_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
 assigned_by uuid NOT NULL DEFAULT auth.uid(),
 assigned_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(plan_id,member_id));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.workout_plans TO authenticated;
GRANT SELECT,INSERT,DELETE ON public.workout_plan_assignments TO authenticated;
GRANT ALL ON public.workout_plans, public.workout_plan_assignments TO service_role;
ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_plan_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY plans_staff_read ON public.workout_plans FOR SELECT TO authenticated USING (public.ces_is_staff() OR EXISTS(SELECT 1 FROM public.workout_plan_assignments a WHERE a.plan_id=id AND a.member_id=auth.uid()));
CREATE POLICY plans_staff_insert ON public.workout_plans FOR INSERT TO authenticated WITH CHECK (public.ces_is_staff() AND created_by=auth.uid());
CREATE POLICY plans_staff_update ON public.workout_plans FOR UPDATE TO authenticated USING (public.ces_is_staff()) WITH CHECK (public.ces_is_staff());
CREATE POLICY plans_staff_delete ON public.workout_plans FOR DELETE TO authenticated USING (public.is_ces_admin() OR created_by=auth.uid());
CREATE POLICY assign_read ON public.workout_plan_assignments FOR SELECT TO authenticated USING (member_id=auth.uid() OR public.ces_is_staff());
CREATE POLICY assign_insert ON public.workout_plan_assignments FOR INSERT TO authenticated WITH CHECK (public.ces_is_staff() AND assigned_by=auth.uid() AND NOT public.ces_is_trainer(member_id));
CREATE POLICY assign_delete ON public.workout_plan_assignments FOR DELETE TO authenticated USING (public.ces_is_staff());