ALTER POLICY coach_ex_read ON public.coach_exercises USING (auth.uid() IS NOT NULL);
ALTER POLICY week_resources_read ON public.program_week_resources USING (auth.uid() IS NOT NULL);
ALTER POLICY routine_covers_read ON public.routine_covers USING (auth.uid() IS NOT NULL);
ALTER POLICY "Members read support contact" ON public.technical_support_contact USING (auth.uid() IS NOT NULL);