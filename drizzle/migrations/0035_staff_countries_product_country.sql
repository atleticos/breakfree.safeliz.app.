CREATE TABLE public.staff_countries (
  user_id uuid NOT NULL,
  country text NOT NULL CHECK (country ~ '^[A-Z]{2}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, country)
);
GRANT SELECT, INSERT, DELETE ON public.staff_countries TO authenticated;
GRANT ALL ON public.staff_countries TO service_role;
ALTER TABLE public.staff_countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read countries" ON public.staff_countries FOR SELECT TO authenticated USING (public.ces_is_staff());
CREATE POLICY "Staff add own countries" ON public.staff_countries FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.ces_is_staff());
CREATE POLICY "Staff remove own countries" ON public.staff_countries FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.ces_my_countries()
 RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT COALESCE(array_agg(DISTINCT c), '{}') FROM (
  SELECT country c FROM public.staff_positions WHERE user_id=auth.uid() AND country IS NOT NULL
  UNION SELECT country FROM public.staff_countries WHERE user_id=auth.uid()) x $$;

ALTER TABLE public.catalog_products ADD COLUMN country text CHECK (country IS NULL OR country ~ '^[A-Z]{2}$');

CREATE OR REPLACE FUNCTION public.ces_guard_product_country()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$ BEGIN
 IF auth.uid() IS NULL OR public.ces_sees_all() THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' AND NEW.country IS NOT DISTINCT FROM OLD.country THEN RETURN NEW; END IF;
 IF NEW.country IS NULL OR NOT (NEW.country = ANY(public.ces_my_countries())) THEN RAISE EXCEPTION 'Country not permitted'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER ces_guard_product_country BEFORE INSERT OR UPDATE ON public.catalog_products FOR EACH ROW EXECUTE FUNCTION public.ces_guard_product_country();