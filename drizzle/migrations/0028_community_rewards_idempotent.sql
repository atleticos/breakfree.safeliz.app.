CREATE TABLE public.community_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('post','comment','like')),
  source_id uuid NOT NULL,
  points integer NOT NULL CHECK (points IN (5,100)),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, action, source_id)
);
GRANT SELECT ON public.community_rewards TO authenticated;
GRANT ALL ON public.community_rewards TO service_role;
ALTER TABLE public.community_rewards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read community rewards"
ON public.community_rewards
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.ces_award_community(p_action text, p_source uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  award integer;
  inserted_count integer := 0;
  next_xp integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_action = 'post' THEN
    IF NOT EXISTS (SELECT 1 FROM public.community_posts p WHERE p.id = p_source AND p.author_id = uid) THEN
      RAISE EXCEPTION 'Invalid post reward';
    END IF;
    award := 100;
  ELSIF p_action = 'comment' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.community_comments c
      JOIN public.community_posts p ON p.id = c.post_id
      WHERE c.id = p_source AND c.author_id = uid AND p.author_id <> uid
    ) THEN
      RETURN jsonb_build_object('awarded', 0, 'xp', COALESCE((SELECT (progress->>'xp')::integer FROM public.profiles WHERE user_id = uid), 0));
    END IF;
    award := 5;
  ELSIF p_action = 'like' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.community_likes l
      JOIN public.community_posts p ON p.id = l.post_id
      WHERE l.post_id = p_source AND l.user_id = uid AND p.author_id <> uid
    ) THEN
      RETURN jsonb_build_object('awarded', 0, 'xp', COALESCE((SELECT (progress->>'xp')::integer FROM public.profiles WHERE user_id = uid), 0));
    END IF;
    award := 5;
  ELSE
    RAISE EXCEPTION 'Invalid community reward';
  END IF;

  INSERT INTO public.community_rewards(user_id, action, source_id, points)
  VALUES (uid, p_action, p_source, award)
  ON CONFLICT (user_id, action, source_id) DO NOTHING;
  GET DIAGNOSTICS inserted_count = ROW_COUNT;

  IF inserted_count = 1 THEN
    UPDATE public.profiles
    SET progress = jsonb_set(progress, '{xp}', to_jsonb(COALESCE((progress->>'xp')::integer, 0) + award), true)
    WHERE user_id = uid
    RETURNING (progress->>'xp')::integer INTO next_xp;
  ELSE
    SELECT COALESCE((progress->>'xp')::integer, 0) INTO next_xp FROM public.profiles WHERE user_id = uid;
  END IF;

  RETURN jsonb_build_object('awarded', inserted_count * award, 'xp', COALESCE(next_xp, 0));
END
$$;
REVOKE ALL ON FUNCTION public.ces_award_community(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ces_award_community(text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ces_award_community(text, uuid) TO service_role;