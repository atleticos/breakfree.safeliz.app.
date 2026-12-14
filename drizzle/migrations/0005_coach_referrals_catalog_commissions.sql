CREATE TABLE public.coach_referral_codes (
  coach_id uuid PRIMARY KEY REFERENCES public.user_roles(user_id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE CHECK (code ~ '^[A-Z0-9]{6,16}$'),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.coach_referral_codes TO anon, authenticated;
GRANT ALL ON public.coach_referral_codes TO service_role;
ALTER TABLE public.coach_referral_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active referral codes are readable" ON public.coach_referral_codes FOR SELECT TO anon, authenticated USING (active OR coach_id = auth.uid() OR public.is_ces_admin());

CREATE TABLE public.client_coach_attributions (
  client_id uuid PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES public.user_roles(user_id),
  referral_code text REFERENCES public.coach_referral_codes(code),
  source text NOT NULL DEFAULT 'referral' CHECK (source IN ('referral','staff_assignment')),
  attributed_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.client_coach_attributions TO authenticated;
GRANT ALL ON public.client_coach_attributions TO service_role;
ALTER TABLE public.client_coach_attributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clients and coaches read attribution" ON public.client_coach_attributions FOR SELECT TO authenticated USING (client_id = auth.uid() OR coach_id = auth.uid() OR public.is_ces_admin());
CREATE INDEX client_coach_attributions_coach_idx ON public.client_coach_attributions(coach_id);

CREATE TABLE public.catalog_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind IN ('book','course','workshop','program','membership')),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text,
  price_minor integer CHECK (price_minor IS NULL OR price_minor >= 0),
  currency text CHECK (currency IS NULL OR currency ~ '^[A-Z]{3}$'),
  commission_rate_bps integer CHECK (commission_rate_bps IS NULL OR commission_rate_bps BETWEEN 0 AND 10000),
  delivery_mode text NOT NULL DEFAULT 'digital' CHECK (delivery_mode IN ('digital','physical','included','service')),
  stock integer CHECK (stock IS NULL OR stock >= 0),
  active boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.catalog_products TO authenticated;
GRANT ALL ON public.catalog_products TO service_role;
ALTER TABLE public.catalog_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read active catalog" ON public.catalog_products FOR SELECT TO authenticated USING (active OR public.ces_is_staff());
CREATE POLICY "Staff create catalog" ON public.catalog_products FOR INSERT TO authenticated WITH CHECK (public.ces_is_staff() AND created_by = auth.uid());
CREATE POLICY "Staff update catalog" ON public.catalog_products FOR UPDATE TO authenticated USING (public.ces_is_staff()) WITH CHECK (public.ces_is_staff());
CREATE POLICY "Admins delete catalog" ON public.catalog_products FOR DELETE TO authenticated USING (public.is_ces_admin());
CREATE INDEX catalog_products_active_kind_idx ON public.catalog_products(active, kind);

CREATE TABLE public.catalog_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES public.profiles(user_id),
  product_id uuid NOT NULL REFERENCES public.catalog_products(id),
  coach_id uuid REFERENCES public.user_roles(user_id),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  amount_minor integer NOT NULL CHECK (amount_minor >= 0),
  currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  payment_provider text NOT NULL,
  payment_reference text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','refunded','cancelled')),
  commission_rate_bps integer CHECK (commission_rate_bps IS NULL OR commission_rate_bps BETWEEN 0 AND 10000),
  commission_minor integer CHECK (commission_minor IS NULL OR commission_minor >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
GRANT SELECT ON public.catalog_sales TO authenticated;
GRANT ALL ON public.catalog_sales TO service_role;
ALTER TABLE public.catalog_sales ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers coaches and admins read sales" ON public.catalog_sales FOR SELECT TO authenticated USING (buyer_id = auth.uid() OR coach_id = auth.uid() OR public.is_ces_admin());
CREATE INDEX catalog_sales_coach_created_idx ON public.catalog_sales(coach_id, created_at DESC);
CREATE INDEX catalog_sales_buyer_created_idx ON public.catalog_sales(buyer_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.ces_my_referral()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); referral public.coach_referral_codes%ROWTYPE;
BEGIN
  IF uid IS NULL OR NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
  SELECT * INTO referral FROM public.coach_referral_codes WHERE coach_id = uid;
  IF NOT FOUND THEN
    INSERT INTO public.coach_referral_codes(coach_id, code)
    VALUES (uid, 'BF' || upper(substr(md5(uid::text), 1, 10)))
    ON CONFLICT (coach_id) DO UPDATE SET coach_id = excluded.coach_id
    RETURNING * INTO referral;
  END IF;
  RETURN jsonb_build_object('code', referral.code, 'active', referral.active,
    'referredClients', (SELECT count(*) FROM public.client_coach_attributions a WHERE a.coach_id = uid),
    'completedSales', (SELECT count(*) FROM public.catalog_sales s WHERE s.coach_id = uid AND s.status = 'completed'),
    'commissionMinor', (SELECT COALESCE(sum(s.commission_minor),0) FROM public.catalog_sales s WHERE s.coach_id = uid AND s.status = 'completed'),
    'currency', (SELECT CASE WHEN count(DISTINCT s.currency)=1 THEN min(s.currency) ELSE NULL END FROM public.catalog_sales s WHERE s.coach_id = uid AND s.status = 'completed'));
END $function$;
GRANT EXECUTE ON FUNCTION public.ces_my_referral() TO authenticated;

CREATE OR REPLACE FUNCTION public.ces_claim_referral(p_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); normalized text := upper(trim(p_code)); coach uuid; existing public.client_coach_attributions%ROWTYPE;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO existing FROM public.client_coach_attributions WHERE client_id = uid;
  IF FOUND THEN RETURN jsonb_build_object('coachId', existing.coach_id, 'attributed', false); END IF;
  SELECT r.coach_id INTO coach FROM public.coach_referral_codes r JOIN public.user_roles u ON u.user_id=r.coach_id WHERE r.code=normalized AND r.active AND u.role IN ('staff','admin');
  IF coach IS NULL OR coach = uid THEN RAISE EXCEPTION 'Invalid referral code'; END IF;
  INSERT INTO public.client_coach_attributions(client_id,coach_id,referral_code,source) VALUES(uid,coach,normalized,'referral') ON CONFLICT(client_id) DO NOTHING;
  RETURN jsonb_build_object('coachId', coach, 'attributed', true);
END $function$;
GRANT EXECUTE ON FUNCTION public.ces_claim_referral(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.ces_referral_dashboard()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); own boolean;
BEGIN
  IF uid IS NULL OR NOT public.ces_is_staff() THEN RAISE EXCEPTION 'Staff required'; END IF;
  own := NOT public.is_ces_admin();
  RETURN jsonb_build_object(
    'referrals', COALESCE((SELECT jsonb_agg(jsonb_build_object('clientId',a.client_id,'name',p.display_name,'source',a.source,'attributedAt',a.attributed_at) ORDER BY a.attributed_at DESC) FROM public.client_coach_attributions a JOIN public.profiles p ON p.user_id=a.client_id WHERE NOT own OR a.coach_id=uid),'[]'::jsonb),
    'sales', COALESCE((SELECT jsonb_agg(jsonb_build_object('id',s.id,'buyerName',p.display_name,'productTitle',c.title,'amountMinor',s.amount_minor,'currency',s.currency,'commissionMinor',s.commission_minor,'rateBps',s.commission_rate_bps,'status',s.status,'createdAt',s.created_at) ORDER BY s.created_at DESC) FROM public.catalog_sales s JOIN public.profiles p ON p.user_id=s.buyer_id JOIN public.catalog_products c ON c.id=s.product_id WHERE NOT own OR s.coach_id=uid),'[]'::jsonb)
  );
END $function$;
GRANT EXECUTE ON FUNCTION public.ces_referral_dashboard() TO authenticated;
