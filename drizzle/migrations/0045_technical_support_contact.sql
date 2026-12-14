CREATE TABLE public.technical_support_contact (
 id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
 whatsapp text NOT NULL DEFAULT '' CHECK (whatsapp = '' OR whatsapp ~ '^\+[1-9][0-9]{6,14}$'),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.technical_support_contact TO authenticated;
GRANT ALL ON public.technical_support_contact TO service_role;
ALTER TABLE public.technical_support_contact ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read support contact" ON public.technical_support_contact FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin adds support contact" ON public.technical_support_contact FOR INSERT TO authenticated WITH CHECK (public.is_ces_admin());
CREATE POLICY "Admin edits support contact" ON public.technical_support_contact FOR UPDATE TO authenticated USING (public.is_ces_admin()) WITH CHECK (public.is_ces_admin());