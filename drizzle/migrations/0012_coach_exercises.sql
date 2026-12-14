CREATE TABLE public.coach_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  muscle_group text NOT NULL DEFAULT 'Piernas',
  material text NOT NULL DEFAULT 'Sin material',
  level text NOT NULL DEFAULT 'Intermedio',
  goal text NOT NULL DEFAULT 'Fuerza',
  instructions text NOT NULL DEFAULT '' CHECK (char_length(instructions) <= 2000),
  image_path text,
  archived boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.coach_exercises TO authenticated;
GRANT ALL ON public.coach_exercises TO service_role;
ALTER TABLE public.coach_exercises ENABLE ROW LEVEL SECURITY;
CREATE POLICY coach_ex_read ON public.coach_exercises FOR SELECT TO authenticated USING (true);
CREATE POLICY coach_ex_insert ON public.coach_exercises FOR INSERT TO authenticated WITH CHECK (public.ces_is_staff() AND created_by = auth.uid());
CREATE POLICY coach_ex_update ON public.coach_exercises FOR UPDATE TO authenticated USING (public.is_ces_admin() OR (public.ces_is_staff() AND created_by = auth.uid())) WITH CHECK (public.ces_is_staff());

CREATE POLICY exercise_images_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'exercise-images');
CREATE POLICY exercise_images_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'exercise-images' AND public.ces_is_staff() AND (storage.foldername(name))[1] = auth.uid()::text);