CREATE OR REPLACE FUNCTION public.ces_delete_my_account()
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $f$
DECLARE uid uuid := auth.uid();
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 DELETE FROM public.catalog_sales WHERE buyer_id = uid;
 DELETE FROM public.client_coach_attributions WHERE client_id = uid;
 DELETE FROM public.workout_coach_comments WHERE member_id = uid;
 DELETE FROM public.workout_plan_assignments WHERE member_id = uid;
 DELETE FROM public.trainer_messages WHERE member_id = uid;
 DELETE FROM public.community_comments WHERE author_id = uid;
 DELETE FROM public.community_posts WHERE author_id = uid;
 DELETE FROM public.community_memberships WHERE user_id = uid;
 DELETE FROM public.community_rewards WHERE user_id = uid;
 DELETE FROM public.community_likes WHERE user_id = uid;
 DELETE FROM public.body_metric_entries WHERE user_id = uid;
 DELETE FROM public.cardio_sessions WHERE user_id = uid;
 DELETE FROM public.program_assistant_messages WHERE user_id = uid;
 DELETE FROM public.program_week_access WHERE user_id = uid;
 DELETE FROM public.league_week_baselines WHERE user_id = uid;
 DELETE FROM public.account_pins WHERE user_id = uid;
 DELETE FROM public.support_reports WHERE user_id = uid;
 DELETE FROM public.user_roles WHERE user_id = uid;
 DELETE FROM public.profiles WHERE user_id = uid;
 DELETE FROM auth.users WHERE id = uid;
END $f$;
REVOKE EXECUTE ON FUNCTION public.ces_delete_my_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ces_delete_my_account() TO authenticated;

ALTER POLICY "community images read" ON storage.objects USING (bucket_id='community-images' AND (select auth.uid()) IS NOT NULL AND ((storage.foldername(name))[1] = (select auth.uid()::text) OR public.ces_is_staff()
 OR EXISTS(SELECT 1 FROM public.community_posts p WHERE p.image_path=objects.name AND (p.author_id=(select auth.uid()) OR public.ces_can_read_country(p.country)))
 OR EXISTS(SELECT 1 FROM public.community_comments c JOIN public.community_posts p ON p.id=c.post_id WHERE c.image_path=objects.name AND (c.author_id=(select auth.uid()) OR public.ces_can_read_country(p.country)))
 OR EXISTS(SELECT 1 FROM public.community_group_profiles g WHERE (g.avatar_path=objects.name OR g.cover_path=objects.name) AND public.ces_can_read_group(g.group_key))));
ALTER POLICY "exercise_images_read" ON storage.objects USING (bucket_id='exercise-images' AND (select auth.uid()) IS NOT NULL AND ((storage.foldername(name))[1] = (select auth.uid()::text) OR public.ces_is_staff()
 OR EXISTS(SELECT 1 FROM public.coach_exercises e WHERE e.image_path=objects.name AND NOT e.archived)));
ALTER POLICY "program_resources_read" ON storage.objects USING (bucket_id='program-resources' AND (select auth.uid()) IS NOT NULL AND ((storage.foldername(name))[1] = (select auth.uid()::text) OR public.ces_is_staff()
 OR EXISTS(SELECT 1 FROM public.routine_covers r WHERE r.path=objects.name)
 OR EXISTS(SELECT 1 FROM public.program_week_resources w WHERE w.infographic_path=objects.name OR EXISTS(SELECT 1 FROM jsonb_each_text(w.magazine_paths) m WHERE m.value=objects.name))));