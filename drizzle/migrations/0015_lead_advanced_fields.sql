ALTER TABLE public.staff_leads
 ADD COLUMN IF NOT EXISTS score integer NOT NULL DEFAULT 3 CHECK (score BETWEEN 1 AND 10),
 ADD COLUMN IF NOT EXISTS meeting_place text NOT NULL DEFAULT '' CHECK (char_length(meeting_place) <= 120),
 ADD COLUMN IF NOT EXISTS next_action text NOT NULL DEFAULT '' CHECK (char_length(next_action) <= 200),
 ADD COLUMN IF NOT EXISTS next_action_at timestamptz,
 ADD COLUMN IF NOT EXISTS contact_method text NOT NULL DEFAULT '' CHECK (char_length(contact_method) <= 40),
 ADD COLUMN IF NOT EXISTS last_contact_at timestamptz;