/*
# Lock down trial_leads: remove broad default grants

1. Problem
- Supabase's default visible schema privileges had granted anon + authenticated full CRUD
  (SELECT/UPDATE/DELETE) on trial_leads, overriding the migration's narrower GRANT.
- Result: anyone could read back visitors' contact details through the Data API.

2. Fix
- Revoke all privileges from anon and authenticated, then re-grant exactly one operation:
  INSERT on trial_leads to anon + authenticated.
- RLS INSERT policy (WITH CHECK true) stays as the only row-level rule.
- SELECT/UPDATE/DELETE remain available to service_role only (staff/dashboard access).

3. Notes
- No data changes; pure privilege correction. Idempotent.
*/

REVOKE ALL ON trial_leads FROM anon, authenticated;

GRANT INSERT ON trial_leads TO anon, authenticated;
