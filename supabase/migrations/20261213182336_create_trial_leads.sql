/*
# Create trial_leads table (public landing page leads)

1. New Tables
- `trial_leads`: free-trial lesson requests submitted by visitors on the public landing page.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `name` (text, not null) — visitor's name
  - `contact` (text, not null) — phone / Telegram / email for reply
  - `language` (text, nullable) — language they want to study
  - `message` (text, nullable) — optional note
  - `status` (text, not null, default 'new') — new | assigned | done
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `trial_leads`.
- Grant INSERT to anon + authenticated so any visitor can submit.
- Grant SELECT, UPDATE, DELETE only to service_role (staff review happens server-side / in the dashboard, not from the browser).
- Single INSERT policy with WITH CHECK (true): leads are intentionally public to create, but not readable back by visitors, so other people's contact details never leak.

3. Notes
- No auth, no user_id: this is a public lead-capture form (single-tenant).
- Leads are intentionally NOT readable via the anon key.
*/

CREATE TABLE IF NOT EXISTS trial_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact text NOT NULL,
  language text,
  message text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE trial_leads ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON trial_leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON trial_leads TO service_role;

DROP POLICY IF EXISTS "anyone can submit a trial request" ON trial_leads;
CREATE POLICY "anyone can submit a trial request"
ON trial_leads FOR INSERT
TO anon, authenticated
WITH CHECK (true);
