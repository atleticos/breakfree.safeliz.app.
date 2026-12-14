CREATE TABLE public.program_week_resources (
  week integer PRIMARY KEY CHECK (week BETWEEN 1 AND 10),
  medical_video_url text NOT NULL DEFAULT '',
  medical_notes text NOT NULL DEFAULT '',
  infographic_path text,
  magazine_paths jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid NOT NULL DEFAULT auth.uid(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.program_week_resources TO authenticated;
GRANT ALL ON public.program_week_resources TO service_role;
ALTER TABLE public.program_week_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY week_resources_read ON public.program_week_resources FOR SELECT TO authenticated USING (true);
CREATE POLICY week_resources_insert ON public.program_week_resources FOR INSERT TO authenticated WITH CHECK (public.ces_is_staff() AND updated_by = auth.uid());
CREATE POLICY week_resources_update ON public.program_week_resources FOR UPDATE TO authenticated USING (public.ces_is_staff()) WITH CHECK (public.ces_is_staff() AND updated_by = auth.uid());

CREATE TABLE public.program_assistant_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  message jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX program_assistant_messages_user_idx ON public.program_assistant_messages (user_id, created_at);
GRANT SELECT, INSERT, DELETE ON public.program_assistant_messages TO authenticated;
GRANT ALL ON public.program_assistant_messages TO service_role;
ALTER TABLE public.program_assistant_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY assistant_read ON public.program_assistant_messages FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY assistant_insert ON public.program_assistant_messages FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY assistant_delete ON public.program_assistant_messages FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE POLICY program_resources_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'program-resources');
CREATE POLICY program_resources_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'program-resources' AND public.ces_is_staff());
CREATE POLICY program_resources_update ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'program-resources' AND public.ces_is_staff());
CREATE POLICY program_resources_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'program-resources' AND public.ces_is_staff());