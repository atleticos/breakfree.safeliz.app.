DROP POLICY IF EXISTS "community images read" ON storage.objects;
CREATE POLICY "community images read" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'community-images' AND (
    (storage.foldername(name))[1] = (select auth.uid()::text)
    OR public.ces_is_staff()
    OR EXISTS (SELECT 1 FROM public.community_posts p WHERE p.image_path = objects.name)
    OR EXISTS (SELECT 1 FROM public.community_comments c WHERE c.image_path = objects.name)
    OR EXISTS (SELECT 1 FROM public.community_group_profiles g WHERE g.avatar_path = objects.name OR g.cover_path = objects.name)
  ));

DROP POLICY IF EXISTS "exercise_images_read" ON storage.objects;
CREATE POLICY "exercise_images_read" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'exercise-images' AND (
    (storage.foldername(name))[1] = (select auth.uid()::text)
    OR public.ces_is_staff()
    OR EXISTS (SELECT 1 FROM public.coach_exercises e WHERE e.image_path = objects.name)
  ));

DROP POLICY IF EXISTS "program_resources_read" ON storage.objects;
CREATE POLICY "program_resources_read" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'program-resources' AND (
    (storage.foldername(name))[1] = (select auth.uid()::text)
    OR public.ces_is_staff()
    OR EXISTS (SELECT 1 FROM public.routine_covers r WHERE r.path = objects.name)
    OR EXISTS (SELECT 1 FROM public.program_week_resources w WHERE w.infographic_path = objects.name
         OR EXISTS (SELECT 1 FROM jsonb_each_text(w.magazine_paths) m WHERE m.value = objects.name))
  ));

DROP POLICY IF EXISTS "Signed in read notifications" ON public.custom_notifications;
CREATE POLICY "Signed in read notifications" ON public.custom_notifications FOR SELECT TO authenticated USING (active OR public.ces_sees_all());