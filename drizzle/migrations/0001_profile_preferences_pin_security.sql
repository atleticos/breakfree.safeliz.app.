ALTER TABLE public.profiles ADD COLUMN revision integer NOT NULL DEFAULT 0, ADD COLUMN basics jsonb NOT NULL DEFAULT '{}'::jsonb, ADD COLUMN preferences jsonb NOT NULL DEFAULT '{}'::jsonb, ADD COLUMN photo_path text;
CREATE TABLE public.account_pins (user_id uuid PRIMARY KEY, salt text NOT NULL, digest text NOT NULL, failures integer NOT NULL DEFAULT 0, locked_until timestamptz);
GRANT ALL ON public.account_pins TO service_role;
ALTER TABLE public.account_pins ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.is_ces_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=auth.uid() AND role='admin'); $$;
GRANT EXECUTE ON FUNCTION public.is_ces_admin() TO authenticated;
CREATE POLICY "Admins read roles" ON public.user_roles FOR SELECT TO authenticated USING(public.is_ces_admin());
CREATE POLICY "Admins read profiles" ON public.profiles FOR SELECT TO authenticated USING(public.is_ces_admin());