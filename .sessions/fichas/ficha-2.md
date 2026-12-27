# CONTINUITY NOTE

- generated: 2026-12-27T08:53:55.318Z
- reason: marco de 75% do contexto
- context: 75% · model opus

OBJECTIVE:
Design, then build, "The Musical Buds": one React Native app (parent, teacher and admin logins) for a music school in India. System design is final (v1.0, 27 Dec 2026); no app code exists. Next phase is screen design.

DECISIONS WITH THE USER:
- No AWS. React Native. System design with flowcharts first, then brand assets, then screens.
- No grades for students. Beginner = song/exercise list with homework and recordings; intermediate = certified course, Coursera-style layout.
- Tracks: Indian vocals, Western vocals, guitar, keyboard/piano. Trinity certifies Western vocals, guitar, piano; Lucknow Gharana (not "Khurana") for Indian vocals.
- Group make-ups: up to 4 a month (weekly class). Solo reschedules: up to 2 a month (my reading of "twice a month"; user did not object). Latest request: 1 hour before class. Admin publishes slots and confirms requests.
- Teacher pay: group ₹500/hour; solo custom per teacher by expertise. Ledger and shares visible to admin only.
- Fees: online to admin bank account, cash recorded by teachers, ₹200 late fine, push + WhatsApp reminders. Monthly fee = 4 classes.
- Month end: teachers confirm class list; admin calculates. AI monthly parent report from teachers' internal remarks.
- My choices, in the design, not explicitly approved: Expo + TypeScript, Supabase (Mumbai) behind own domain, Razorpay, WhatsApp Business Platform, Expo Push, Claude Sonnet 5.6.
- Ten unconfirmed defaults are in the report under "Defaults in version 1.0" (e.g. no-show paid, no class on fifth week, mid-month joiners pay for classes left, school absorbs Razorpay 2%).

FILES TOUCHED:
.report/2026-12-27-report-system-design.md (source of truth)
.report/00-INDICE.md
.report/diagrams/01-whole-system … 12-data-learning (.json spec + .svg each)
.scripts/build-design-page.py
.seecode/config.json
Page: https://claude.ai/artifact/FuD37mgZH3PuhqqBfz2891 (slug 78aa08f7-f74a-4f36-b7d1-a6647f4aecc4, version 1798361598-9dbc, private)

TASKS:
- Done: system design v1.0, 12 diagrams, page updated.
- In progress: none.
- Pending: brand assets from user; screen design; app build (7-step order in report). Nothing committed; the user has not asked for a commit.

VERIFICATION:
- VERIFIED: `python .scripts/build-design-page.py OUT_DIR` printed "ok 25693 12"; anchor/image script found no broken anchors or missing images; headless Chrome screenshots at 1240 px, light theme, looked clean.
- VERIFIED: grep found 0 occurrences of the school's bank details in the report and page (checked at first publish).
- `validador-visual` REJECTED the first version; defects were fixed and self-checked, agent not re-run.
- NOT VERIFIED: Razorpay accepting a personal savings account (ask Razorpay); Meta's official India WhatsApp price; moving the current WhatsApp number without losing chats; Razorpay package with current Expo (test build); issuer named on the Indian vocals certificate (ask school; web search found no "Lucknow Gharana" exam).

KNOWN PROBLEMS:
- Indian ISPs blocked supabase.co in Feb 2026: the app must use its own domain.
- Postgres access rules hide rows, not columns: private remarks stay in their own `remarks` table.
- Stop hook rejects guess words such as "probably": use VERIFIED / NOT VERIFIED.
- SeeCode global settings belong to another project (ALKMY); keep the project `.seecode/config.json`. Edit the JSON specs directly: the scratchpad `specs.py` is outdated and would overwrite later edits.
- Re-exporting 01 or 07 drops the injected `<style id="mb">` that enlarges role labels; re-add it.
- `swimlane` ignores `dir: TB`; 01 and 07 are flowcharts with groups.
- Python on Windows prints cp1252: set PYTHONIOENCODING=utf8.
- User declined to engage with the AWS plugin usage notice: nothing recorded.

NEXT STEP:
Receive the brand assets (logo, colours, fonts, photos, reference apps; suggested folder `.files/`), then design the parent, teacher and admin screens from the v1.0 report.
