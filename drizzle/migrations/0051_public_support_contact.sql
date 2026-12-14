CREATE OR REPLACE FUNCTION public.ces_public_support_contact()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$ SELECT whatsapp FROM public.technical_support_contact WHERE id = true LIMIT 1 $$;
REVOKE ALL ON FUNCTION public.ces_public_support_contact() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ces_public_support_contact() TO anon, authenticated, service_role;