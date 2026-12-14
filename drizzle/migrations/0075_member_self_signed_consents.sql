CREATE TABLE public.member_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL UNIQUE REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  signer_name text NOT NULL,
  identity_number text NOT NULL,
  document_text text NOT NULL,
  client_signature jsonb NOT NULL,
  signed_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.member_consents TO authenticated;
GRANT ALL ON public.member_consents TO service_role;
ALTER TABLE public.member_consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY member_consent_read ON public.member_consents FOR SELECT TO authenticated USING (public.ces_can_read_evaluation(member_id));
CREATE POLICY member_consent_insert ON public.member_consents FOR INSERT TO authenticated WITH CHECK (member_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.ces_guard_member_consent() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE stroke jsonb; point jsonb; sig jsonb := NEW.client_signature;
BEGIN
  NEW.signed_at := now();
  IF length(trim(NEW.signer_name)) NOT BETWEEN 3 AND 200 OR length(trim(NEW.identity_number)) NOT BETWEEN 3 AND 80 OR length(NEW.document_text) NOT BETWEEN 1000 AND 20000 THEN RAISE EXCEPTION 'Consentimiento incompleto'; END IF;
  IF jsonb_typeof(sig) IS DISTINCT FROM 'array' OR jsonb_array_length(sig) NOT BETWEEN 1 AND 100 OR octet_length(sig::text) > 250000 THEN RAISE EXCEPTION 'Firma no válida'; END IF;
  FOR stroke IN SELECT * FROM jsonb_array_elements(sig) LOOP
    IF jsonb_typeof(stroke) IS DISTINCT FROM 'array' OR jsonb_array_length(stroke) NOT BETWEEN 2 AND 2000 THEN RAISE EXCEPTION 'Firma no válida'; END IF;
    FOR point IN SELECT * FROM jsonb_array_elements(stroke) LOOP
      IF jsonb_typeof(point) IS DISTINCT FROM 'array' OR jsonb_array_length(point) <> 2 OR jsonb_typeof(point->0) <> 'number' OR jsonb_typeof(point->1) <> 'number' OR (point->>0)::numeric NOT BETWEEN 0 AND 1 OR (point->>1)::numeric NOT BETWEEN 0 AND 1 THEN RAISE EXCEPTION 'Firma no válida'; END IF;
    END LOOP;
  END LOOP;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_member_consent BEFORE INSERT ON public.member_consents FOR EACH ROW EXECUTE FUNCTION public.ces_guard_member_consent();