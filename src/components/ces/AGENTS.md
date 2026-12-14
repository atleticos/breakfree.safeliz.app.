# Nutrition
- Select nutrition cover media by the active tab; render calorie balance only for the food diary, so tips and books keep their own supplied imagery without changing nutrition calculations.
- Weekly nutrition repeats equal-width week chips and recenters by a whole cycle; reuse the existing swipe sound only after gestures, so the loop keeps week order and respects sound settings.
- Store training-day membership on each plan exercise in the existing JSON; legacy entries belong to day one and client sessions use day-specific IDs, so multi-day plans remain backward-compatible without merging sessions.
- Use a shared portion-to-grams control with editable food-specific equivalence; keep personal foods/meals in owner-scoped device storage and log through the selected-day provider, so measures do not invent nutrients or cross accounts.
- Preserve source photos in diary records, use matching local food photos when absent and disclose generic placeholders for unknown products, so imagery never claims to depict an unidentified product.
- Store dated nutrition declarations and their bounded audit history beside injuries/conditions in owner-only profile basics; server-validate writes and preserve other JSON fields, so health information stays private.
- Reuse saved metabolic estimates, label their source, and persist the selected plan per day; require transfer confirmation and derive daily comparisons from actual entries, so planning and consumption are not confused.
- Theme Buttons with shared tokens and explicit exceptions, so styling stays consistent.
- Staff sections reuse authorized tools and label unconnected operations, so no metric is invented.
- Keep foods day-scoped; floating nutrition tools reuse entry/scanner callbacks. Lazy-load and stop cameras; account-scoped device shopping lists never award XP.
- Use the live Open Food Facts catalog with country-first pagination and store tags; keep nutrient parsing browser-safe, preserve missing values and use selected-day diary callbacks for product detail transfers.
- Keep MAGABOOK recipes multilingual with original quantities, steps and PDF pages; key images by recipe ID, retain canonical filters and never invent nutrients.
- Weekly nutrition tips and shopping items are typed data sourced from that week's magazine (weekly-nutrition-data.ts) and tick into the shared device shopping list through shopping-list.ts helpers plus its change event, so guidance is never invented and every list view stays in sync without XP.
- Separate generated meal plans from official recipes; require explicit nutrients, bounded adult ranges and idempotent day logging without XP. Save consent as authenticated owner writes.
- Full-screen layers opened inside a Radix dialog (share card, workout back arrow) portal to body with pointer-events:auto, since the modal disables body pointer events and its transform breaks position:fixed.

# Evaluation and wellness
- Evaluation dossiers use member-scoped RLS and immutable signed consent snapshots; staff drafts use revision checks, so health data cannot cross clients or silently overwrite concurrent edits.
- Wellness uses dated body_metric_entries and owner preferences; derived water/BMI/goals never grant rewards, and unknown clinical reference ranges remain undisclosed.
- Stock balances change only through locked, audited movements; country-scoped assistants cannot change location countries or bypass stock availability.
- Candidate certification advances sequentially via manager RPC; existing consultants remain official, and pending candidates keep participant access until final activation.

- Stamp newly edited program-day habits with their local calendar date and sync dated water/sleep through the profile trigger; preserve undated history and keep derivations reward-free.
- Share wellness queries and evaluation draft commands in client-safe modules, so water targets stay consistent and autosaves retain completed evaluations.
- Build consent and evaluation-report PDFs in the browser from the RLS-read rows (evaluation-pdf.ts) and deliver through the share-sheet helper, so signed copies need no storage or email and only authorized readers can produce them.
- Member self-signed consents live in their own insert-once owner table (no consultant fields) read through the same dossier check, so staff-signed evaluation consents stay two-signature and immutable.
- Manual reference tables are typed data in src/lib/metric-references.ts, matched against the printed cell ranges, so categories are never invented; the printed sheets (ES/EN pointers in src/assets/laminas) only illustrate the in-app tables.
