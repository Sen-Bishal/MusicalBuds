# CONTINUITY NOTE

- generated: 2026-12-27T08:41:05.981Z
- reason: marco de 60% do contexto
- context: 66% · model opus

OBJECTIVE:
Design, then build, The Musical Buds app: one React Native app (parent, teacher, admin logins) for a music school with centers and home classes. The system design with flowcharts is finished; no app code exists.

DECISIONS WITH THE USER:
- No AWS ("no need for aws"). React Native. "Design the system first with proper flow chart".
- From the user's notes: no grades; admin sets slots and confirms make-up (group) and reschedule (solo) requests; monthly attendance plus AI report from teachers' internal remarks; beginner = song/exercise list, intermediate = certified Coursera-style course; 4 tracks (Indian vocals, Western vocals, guitar, keyboard/piano); push + WhatsApp; online fees to admin's bank, cash recorded by teachers; ledger and teacher shares visible to admin only; ₹200 late fine; onboarding fully in app; teacher nudges after class; teacher confirms class list at month end, admin calculates.
- The user did not answer the AWS Startup Advisor data notice (nothing recorded).
- My choices, not yet confirmed by the user: Expo + TypeScript, Supabase Mumbai behind own domain, Razorpay, Meta WhatsApp Business Platform, Expo Push, Claude Sonnet 5.6, teacher approves report.
- 8 open questions, with assumptions: share per class or % (either, per teacher); fifth Saturday (no class, make-ups); make-up rules (24 h notice, 1 a month, 30 days); late = day after month's first class; external exam board, admin uploads content; "their place" = student's home; teacher approves report; school pays the 2% charge.

FILES TOUCHED:
.report/2026-12-27-report-system-design.md
.report/00-INDICE.md
.report/diagrams/01-whole-system to 12-data-learning (.json spec + .svg each)
.scripts/build-design-page.py
.seecode/config.json
Outside the repo: diagram spec generator specs.py in C:/Users/user/AppData/Local/Temp/claude/s/483665470162/scratchpad/ (temporary; the .json specs are in the repo)
Artifact (private): https://claude.ai/artifact/FuD37mgZH3PuhqqBfz2891, slug 78aa08f7-f74a-4f36-b7d1-a6647f4aecc4, version 1798360826-1e33

TASKS:
- Done: fact research, architecture, 12 diagrams, data model, report, artifact page.
- In progress: nothing.
- Pending: the 8 answers; screen design; build order 1 foundation, 2 class day, 3 money, 4 WhatsApp, 5 requests, 6 learning, 7 monthly report.
- Nothing committed (branch master, no commits; all files untracked).

VERIFICATION:
- VERIFIED: `python .scripts/build-design-page.py OUT_DIR` returned "ok 22603 12" (12 figures). Headless Chrome screenshot at 1240 px, light theme, of the corrected page: all 12 diagrams load. Grep for the bank account, IFS and phone numbers in the report and page, run before the last fixes: 0 matches.
- VERIFIED from vendor pages: Supabase Mumbai region, Pro $25 + domain $10 a month; Razorpay T+2 working days, signed webhooks, x-razorpay-event-id; Apple 3.1.3(d)/(e); Sonnet 5.6 $2 in / $10 out per MTok.
- validador-visual REJECTED the first version; its flow-logic defects were fixed and I checked the screenshots, but the agent was not rerun.
- NOT VERIFIED: Razorpay accepting a personal savings account; official WhatsApp INR price (resellers say ₹0.115 to ₹0.145); moving the school's current WhatsApp number; Razorpay package with current Expo; DPDP date 13 May 2027 (secondary sources only); corrected page in dark theme and phone width.

KNOWN PROBLEMS:
- Supabase was blocked by Indian ISPs in Feb 2026: the app must use its own domain, not supabase.co.
- Postgres row rules hide rows, not columns: private remarks stay in their own `remarks` table.
- Global SeeCode settings point to another project (ALKMY); this project's .seecode/config.json overrides them.
- SeeCode swimlanes ignore dir TB and come out over 1600 px wide: use a flowchart with one column per role.
- Re-exporting SVGs drops the `<style id="mb">` patch that enlarges role labels; reapply it.
- Python on Windows prints in cp1252: set PYTHONIOENCODING=utf8 for ₹ and arrows.
- Bank details from the user's message were left out of the design files.

NEXT STEP:
I asked "What should come next?" with three options: answer the 8 questions, design the screens, or start building (Expo app with sign-in and onboarding). Act on the user's choice.
