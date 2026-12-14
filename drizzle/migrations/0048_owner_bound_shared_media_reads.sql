DROP POLICY IF EXISTS exercise_images_read ON storage.objects;
CREATE POLICY exercise_images_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'exercise-images' AND ((storage.foldername(name))[1] = (select auth.uid()::text) OR owner_id = (select auth.uid()::text) OR public.ces_is_staff()));
DROP POLICY IF EXISTS program_resources_read ON storage.objects;
CREATE POLICY program_resources_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'program-resources' AND ((storage.foldername(name))[1] = (select auth.uid()::text) OR owner_id = (select auth.uid()::text) OR public.ces_is_staff()));