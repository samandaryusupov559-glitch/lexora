# Project memory

## Product intent & audience

- "Lexora" is an existing Uzbek-language school platform (student journals, teacher journal checking, payments, on-site shop, speaking club, Telegram bot, 3D city game).
- User chose option **1**: a polished public landing page for the language center — built and delivered as `landing.html`.
- Audience: prospective students/families via the landing; students, teachers, admin use the platform behind it.

## Brand personality & voice

- Friendly, encouraging, education-oriented; copy in Uzbek.
- Polished yet lively, not corporate-stiff — the 3D game signals appetite for playful visuals.

## Visual design & UX direction

- App-wide established palette: navy / cream / coral with an "editorial" style — landing matches it.
- Landing structure delivered: hero with a mock journal page (corrections + "Great work!" stamp), features grid (journal, practice packs, speaking club, Lexora City, Telegram bot, library), teacher cards with photos, footer linking to the app, subtle animations.
- Free-trial form fields: name, contact, language, optional note; includes a honeypot field for bot spam reduction.

## Decisions, constraints & rationale

- Leads persist in a new `trial_leads` table in Supabase (standalone from the Firebase app so lead capture doesn't depend on it).
- Security hardened: RLS allows inserts only; SELECT was found leaking via default Data API grants and fixed — contact details are write-only from the browser. Staff review must happen server-side.
- End-to-end submission path was tested and verified; test rows cleaned up.
- Teacher photos are Pexels stock placeholders, disclosed in fine print on the page; real photos can be swapped in later.

## Open questions & assumptions

- Assumption: landing promotes the existing platform without altering it.
- Open: Telegram bot doesn't notify about new leads yet — user was offered wiring it up; awaiting response.
- Open: server-side lead review flow (who reviews, with what auth/role) is undefined; keep auth/credential references to secure storage only, never inline values.