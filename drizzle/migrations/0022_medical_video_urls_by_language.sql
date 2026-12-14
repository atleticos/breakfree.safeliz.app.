ALTER TABLE public.program_week_resources ADD COLUMN medical_video_urls jsonb NOT NULL DEFAULT '{}'::jsonb;
UPDATE public.program_week_resources SET medical_video_urls = jsonb_build_object('es', medical_video_url) WHERE medical_video_url <> '';
COMMENT ON COLUMN public.program_week_resources.medical_video_url IS 'DEPRECATED: replaced by medical_video_urls (per language)';