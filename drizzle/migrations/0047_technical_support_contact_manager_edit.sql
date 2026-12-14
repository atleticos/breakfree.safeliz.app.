DROP POLICY IF EXISTS "Admin adds support contact" ON public.technical_support_contact;
DROP POLICY IF EXISTS "Admin edits support contact" ON public.technical_support_contact;
CREATE POLICY "Managers add support contact" ON public.technical_support_contact FOR INSERT TO authenticated WITH CHECK (public.ces_sees_all());
CREATE POLICY "Managers edit support contact" ON public.technical_support_contact FOR UPDATE TO authenticated USING (public.ces_sees_all()) WITH CHECK (public.ces_sees_all());