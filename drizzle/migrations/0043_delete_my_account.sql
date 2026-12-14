CREATE OR REPLACE FUNCTION public.ces_delete_my_account()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); s text[]; steps text[][] := ARRAY[
 ['catalog_sales','buyer_id'],['client_coach_attributions','client_id'],['workout_coach_comments','member_id'],['workout_plan_assignments','member_id'],['trainer_messages','member_id'],['community_comments','author_id'],['community_posts','author_id'],
 ['community_memberships','user_id'],['community_rewards','user_id'],['community_likes','user_id'],['body_metric_entries','user_id'],['cardio_sessions','user_id'],['program_assistant_messages','user_id'],['program_week_access','user_id'],['league_week_baselines','user_id'],['account_pins','user_id'],['support_reports','user_id'],['user_roles','user_id'],['profiles','user_id']];
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 FOREACH s SLICE 1 IN ARRAY steps LOOP
  IF to_regclass('public.'||s[1]) IS NOT NULL THEN
   EXECUTE format('DELETE FROM public.%I WHERE %I = $1', s[1], s[2]) USING uid;
  END IF;
 END LOOP;
 DELETE FROM auth.users WHERE id = uid;
END $$;
REVOKE ALL ON FUNCTION public.ces_delete_my_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ces_delete_my_account() TO authenticated;