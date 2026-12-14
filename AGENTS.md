<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- Store the shared technical-support WhatsApp in a singleton contact table with manager/admin-only RLS writes; public support reads only its number through a fixed, parameterless RPC, so legal/contact pages work without exposing private tables or reports.
- Leads reuse next_action and next_action_at for contact reason and a local date/time converted to UTC, preserving existing records and access rules.
- Prime audio on gestures; cache owner sound/theme/language offline and keep visuals separate from XP.
- Derive milestones from seven-day completion transitions; advice reuses the catalog once per owner/date. Neither grants XP.
- Keep avatar paths private in profile basics, refresh signed URLs, merge profile JSON and share settings through a provider.
- Rotate greetings after hydration per owner/date, excluding the last thirteen; omit mock details and duplicate training branding.
- Translate authored UI through a shared Spanish/English dictionary, keep stored option values canonical and searchable recipe aliases bilingual, and never translate member-written posts/messages or identities.
- Separate group identity/posts from private progress; trusted country/coach assignments scope feeds, RPC member counts and staff edits. Isolate trainer posts with RLS and retain verified trainer WhatsApp access.
- Emit congratulations centrally from progress updates; habit goal tiles are entry controls and day-scoped XP markers prevent reward farming.
- Derive daily medals from exact workout sets, day-specific reading markers and actual food entries; visuals never write progress or award XP.
- Keep weekly availability in server-owned program access rows; derive locks from confirmed access and validate locked day writes at the database boundary, preserving the existing offline queue.
- Reuse protected routes and MobileMenu; keep primary navigation in the member shell. Show readings edge-to-edge with questions before completion and preserve the selected day.
- Queue day workout snapshots for owner/coach reads with authorized media and idempotent rewards; estimate duration from prescribed sets/rests.
- Assign routines through coach-scoped RLS; program and training share day session IDs to preserve progress.
- Scope program days through DailyProgressProvider and day-keyed queued records; preserve account XP, coins and legacy current-day records.
- Feature UI lives in src/components/ces (read its AGENTS.md); metadata in routes; weekly activities use protected pages, not modals.
- The member shell owns the sole floating menu: assistant, meal photo and community post.
- Keep assistant conversation instructions server-only and separate from factual retrieval.
- Private routes use the authenticated layout; staff checks use trusted roles and role mutations verify admin server-side.
- PINs are server-verified session-bound secondary checks; five failures lock access.
- Persist private progress through account-scoped IndexedDB queue and owner-RLS revision checks; never overwrite a server conflict silently.
- Register the shell worker via its guard outside dev/preview; never cache auth/RPC.
- Store progress images in a private account-folder bucket and use short-lived signed URLs to preserve privacy.

- Use vertical reader decks with separate headings/photo actions; preserve locks, XP and gestures.
- Keep the 70 readings in one typed week/day catalog; weekly resources reuse it without rewards and disclose missing originals/medical content. Schedule owner-local reminders to stay offline-first.
- Serve supplied PDFs by immutable pointers; staff overrides use private storage + week rows, device copies use IndexedDB, and assistant facts come only from published text.
- Keep coach attribution permanent and write-once from a validated referral code or first staff assignment; derive sale commissions from the product's nullable rate so undecided rates remain pending.
- Technical reports use an admin-managed support-agent table, not a new role, so support staff retain their coach role.

- Reuse HabitCards and selected-day food entry; stored values drive gold, and retained XP markers prevent reward farming on corrections.
- Client summaries use scoped queries; never infer missing metrics. Sales goals use merged owner preferences, unrounded conversion and ceiling consultations; assistant totals reuse authorized consultant reads.

- Staff positions gate client, usage, sales and team lead reads via ces_sees_trainer; lead writes remain owner-only.
- Community rewards use the authenticated idempotent ledger; animations only reflect confirmed awards.

- Admin-verified staff RPC allows own-country edits, never self-demotion.
- Serve MoveKit media from R2; localize exact catalog strings, retaining stored names and coach text to preserve history.
- `npm run build:mobile` emits a static SPA dist/index.html for Capacitor; the default build stays SSR for hosting and server functions.
- Official program routines (10 weeks × 4 levels × 4 materials) are generated in program-routines.ts, not stored rows; one-sided moves are two entries (side 1/2) with the second clip mirrored, and the day-7 walk is a video-less check log, so every day stays consistent and offline.
- Official program routines are generated per material (none, `-miniband`, `-bands`, `-weights` ids) from curated stock slug tiers in program-routines.ts with the coach's split/warm-up/side rules enforced by tests.
- Official program routines stay generated; staff edits are workout_plans rows with `replaces` = official id and new week routines use `program_week`, merged by mergeProgram so originals can be restored by deleting the edit.
- Training library enumerates all program weeks through the same merge/session IDs as daily workouts; optional equipment plans stay in a separate catalog using exact MoveKit material matches, so daily defaults and day records remain independent.
- Cache community image signatures in account-keyed Query entries shorter than their expiry and eagerly load group avatars; keep private links out of persistent storage to reuse media without crossing accounts.
- Load the floating assistant on demand and defer community feeds until a group opens, so navigation does not wait for unused conversations or posts.
- Load workout players and heavy staff sections only when opened; serve optimized WebP copies of bundled covers and medals while retaining originals, so initial navigation avoids unused catalogs and oversized imagery.
- Keep the ~4 MB MoveKit poster out of thumbnails/posters and buffer the current clip plus the next two, so slow phones never wait between exercises.
- Native icon/splash sources live in resources/ (generated from the official symbol) and are exported with @capacitor/assets; the root shell renders a static boot splash with a timed retry so the native webview is never blank before hydration.
- Gestora de control data lives in a date-keyed controller/manager-only log table and a guarded consultant RPC exposing counts only (no amounts), so supervision never reveals pay or earnings.
- Share body-metric definitions between staff editing and member progress; staff writes use an atomic dated RPC with manager/assigned-consultor/same-country-assistant checks and member reads explicitly filter the owner, so corrections retain history without exposing other clients.
- Control-desk tabs share one selected value and retain mounted drafts, so only one panel is visible without losing unsaved task input.
- Scope staff navigation/canvas theme tokens to the coach shell and mix gradients in OKLab, so the member theme stays independent and brand interpolation avoids unintended hues.

- Keep staff navigation/rendering gates shared and separate from usage reads; assistant summaries use authorized consultant IDs and assistant account edits verify trusted country and reject privileged targets or country changes, so hidden tools cannot broaden access.
- Workout XP: day markers -2/-3 + per-log `rewarded` (workout-rewards.ts) cap two rewarded routines/day without farming.
- Program covers: small bundled WebP per material×focus×variant, preloaded by the day picker.
- iOS uses `npm run build:ios`; `build` stays SSR so hosting keeps working.
- Spanish text written outside `t()` is translated by AutoTranslate (whole-text exact match on the document, `translations-auto.json` as [en, fr, pt]); mark member-written content `translate="no"`, so nothing users wrote is altered.
- MoveKit clips play from light hosted copies with first-frame posters (`movekit-media.json`, pointers in src/assets/movekit); unknown clips keep the R2 original, so lists and players never wait on 3 MB files.
- Onboarding asks once per sign-in (mark = `last_sign_in_at` in device storage) and is mounted in the provider for every role; measures are asked to members only and saved only when changed.

- Nutrition renders tips, food diary and MAGABOOK tabs separately, defaulting to tips; keep generated meal-plan modules dormant with no app entry, so the retired feature can be restored without deleting its catalog.
- Preserve capacitor.config.json and the build:mobile static SPA pipeline; do not introduce CocoaPods, and keep navigation/media compatible with iOS WKWebView to retain the existing native delivery workflow.
