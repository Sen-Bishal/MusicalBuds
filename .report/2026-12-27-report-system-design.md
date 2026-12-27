# The Musical Buds app: system design

One React Native app with three logins (parent, teacher, admin) puts registration, attendance, class notes, make-ups and fees in one place. The app talks to one Postgres database, and the server handles every payment, approval and message.

**Version 1.1, 27 December 2026.** No code is written yet. Rules the school confirmed are under [Agreed rules](#agreed-rules), and the ones I filled in are under [Defaults](#defaults). Four outside facts are still [not verified](#not-verified).

## The whole system

![A student's path from registration to the monthly report, by role](diagrams/01-whole-system.svg)

The key step is **Log class**. Attendance, class flow and cash collected are entered once, straight after class. The parent's view, the monthly report and the teacher's share are all built from that entry, which is why the app chases teachers who skip it.

## Who can do what

| | Parent | Teacher | Admin |
|---|---|---|---|
| Student details | Own children | Own students | All |
| Attendance | View | Mark, own classes | View and correct |
| Private remarks | Never | Write, own students | View |
| Monthly report | Read once approved | Edit and approve | View all |
| Songs, homework, recordings | View | Upload and assign | View all |
| Certified course content | View own course | Mark lessons done | Create and edit |
| Make-up and reschedule | Request | View result | Confirm or decline |
| Slots, batches, centers | View open seats | View own | Create and edit |
| Fees | Own invoices and receipts | Paid or unpaid; record cash | All, plus waive fines |
| Ledger and teacher shares | Never | Never | Only admin |

There are no grades or scores anywhere: no field in the database, no screen, and an explicit rule in the report prompt.

The database enforces these limits, not just the screens. A teacher with a modified app still cannot read the ledger.

## Architecture

![App, server functions, database and outside services](diagrams/02-architecture.svg)

| Part | Choice | Why |
|---|---|---|
| App | React Native with Expo, TypeScript | One codebase for Android and iOS |
| Backend | Supabase, Mumbai region | Postgres, phone sign-in, file storage and scheduled jobs in one service. Fees and shares need a relational database |
| Address | Your own domain, such as `api.yourdomain.in` | Indian internet providers blocked `supabase.co` in February 2026. With your own domain in the app, you can move the backend without an app update |
| Online fees | Razorpay | UPI, cards and netbanking, settled to the admin's bank account |
| WhatsApp | Meta's WhatsApp Business Platform | The only official way to send automated messages |
| Push | Expo Push | One integration for Android and iOS |
| Monthly report | Claude Sonnet 5.6 | Turns short, informal remarks into a warm paragraph |

**Reads and writes take different routes.** The app reads directly from the database under the access rules. Anything involving money, seats or approvals goes through a server function, so it either completes fully or not at all.

## Login

| Who | How they sign in |
|---|---|
| Parent | Phone number and a one-time code |
| Teacher | Same, but only numbers the admin has added |
| Admin | Phone code, then a second code from an authenticator app |

**Email is the backup.** It is collected at registration and verified. Anyone who loses their number can sign in with a code sent to their email, and receipts go there too. There are no passwords to forget or leak.

Phone codes go by WhatsApp first, with SMS as the fallback. With only one admin, a lost phone could lock the school out, so set up a second admin login and keep it as a spare.

## Services

Sized for today's 200 students, 20 to 25 teachers and one admin.

| Need | Service |
|---|---|
| Database | Supabase Postgres |
| Login | Supabase Auth |
| Recordings, sheet music, photos | Supabase Storage |
| Fees, seats and approvals | Supabase Edge Functions |
| Timed jobs | Supabase Cron |
| Message queue with retries | Supabase Queues |
| Email codes and receipts | An email sending service, to be chosen |
| Crash and error alerts | Sentry |

**Room to grow.** Attendance adds about 9,600 rows a year, which is tiny for Postgres. The plan includes 100,000 monthly users and 100 GB of files, enough for roughly 33,000 three-minute audio recordings. Video would fill it much faster, so video lessons should be links or have a size limit.

**Caching without Redis.** The app keeps recent data on the phone, so screens open quickly and the timetable works offline. Fees and seats are always rechecked with the server. Redis would add a second copy of the data that can go stale, with nothing at this size that needs it. Add it only if monitoring shows common screens staying slow after the database indexes are tuned. The app itself would not change.

**Two copies.** A test system and a live one, so testing never touches real students or payments.

**Backups.** Supabase keeps daily backups for 7 days. A monthly export of the ledger is stored separately, because fee records are needed for longer.

## Onboarding

![Registration flow, from phone verification to active student](diagrams/03-onboarding.svg)

The form collects everything in the current WhatsApp message, with two changes:

- **Age is calculated** from date of birth, so it never goes out of date.
- **Batch choice is a picker**, not free text. Parents choose course, then center, day and slot, and see only batches with seats left.

One parent can add several children under one phone number. If a batch is full, the family can join a waitlist and gets a push when a seat opens. Adult students register as their own guardian. The admin sets beginner or intermediate when approving.

**Existing students:** the admin imports the current list once. When those parents verify their number, their child is already there, with no form to fill in.

## Make-up and reschedule requests

![Request flow for group make-ups and solo reschedules](diagrams/04-reschedule.svg)

- **Group:** the student joins another batch of the same course and level that has a free seat. Up to **4 make-ups a month**, one for each weekly class.
- **Solo:** the class itself moves to one of the teacher's open slots. Up to **2 reschedules a month**.
- Parents only see slots the admin has published, filtered by center, teacher and time. Center does not apply to solo classes at home.
- The seat is held while the request is pending, so two parents cannot be promised the same one. The app checks the make-up rules (notice, monthly limit, expiry) before a request goes in, and gives the reason if one is refused. If the admin has not answered in 24 hours, the admin gets a reminder.
- **Cutoff:** a request must be made at least **1 hour before the class starts**. Requests for a class starting within 24 hours are marked urgent for the admin, and the teacher is told at once that the student may not attend. If the class starts before the admin answers, the request stays open and the student is marked "make-up requested", not absent.

## After every class

![Teacher reminder flow after a class ends](diagrams/05-class-day.svg)

The teacher fills one screen with three parts:

1. **Attendance** for each student.
2. **Class flow:** what was taught, homework, and an optional private remark per student.
3. **Fee received:** shown only for students who still owe this month's fee.

The push names what is missing, for example "Guitar, Saturday 5 pm: attendance not marked". Teachers get at most two pushes per class, then it appears on the admin's home screen until the teacher fills it in.

## Fees

![Fee flow, from invoice through payment to the ledger](diagrams/06-fees.svg)

- **Invoice:** created 5 days before the month starts, so a family whose first class falls on the 1st still gets notice. Payment is due by the month's first class.
- **Online:** the invoice is marked paid only when Razorpay's signed confirmation reaches the server. The app's own "success" screen is not trusted. Repeat confirmations are ignored using Razorpay's event ID.
- **Cash:** the teacher records it, and the parent immediately gets a receipt. A parent who paid but got no receipt will ask, which catches missed entries.
- **Direct transfer:** some parents will keep paying by bank or Google Pay. The admin records these, otherwise the app would send late notices to people who have paid.
- **Before the due date** a parent gets reminders only. **Late fee:** ₹200 is added once per invoice after the due date. The admin can waive it with a reason.

### Teacher pay

| Class type | Rate |
|---|---|
| Group | ₹500 an hour, the same for every teacher |
| Solo | Custom hourly rate per teacher, set by the admin according to expertise |

Pay is the class length multiplied by the rate, so a 90-minute group class pays ₹750. The number of students in a group does not change it. Only the admin sees the rates. Attendance decides what is payable: a solo class with an absent student counts as a no-show and is paid, while a moved class is paid on its new date.

### Admin ledger

Entries are never edited or deleted. Mistakes are fixed with a correcting entry, so every total can be traced. For each teacher and month the admin sees classes taken, share earned, cash already held and the net amount to pay.

*Example with made-up numbers: a teacher took 24 hours of group classes, so earned ₹12,000, and is holding ₹5,000 in cash fees, so the admin pays ₹7,000.*

## Month end

![Month-end class confirmation and share calculation](diagrams/07-month-end.svg)

The teacher confirms which classes happened but never sees amounts. The calculation is blocked until every class is confirmed or corrected. Once locked, a month cannot change; later corrections go into the next month.

## Monthly parent report

![AI report flow with teacher approval](diagrams/08-ai-report.svg)

The report covers attendance, what was taught and what to practise at home. It is drafted from the teacher's private remarks, so **a teacher approves it before a parent sees it**. A blunt note to self should not reach a family by accident.

Only the first name, attendance, class notes and remarks go to the AI service. Phone numbers, addresses and dates of birth do not. If a student has no remarks that month, the report covers attendance and topics only and does not invent progress.

## Learning content

![Beginner song list and intermediate certified course](diagrams/09-learning.svg)

Each of the four tracks (Indian vocals, Western vocals, guitar, keyboard/piano) has both levels:

- **Beginner:** a list of songs and exercises uploaded by the teacher. Parents see homework and recordings.
- **Intermediate:** a course page in the style of Coursera, with modules, lessons and a progress bar. The teacher marks lessons complete, with no score.

| Intermediate track | Certified by |
|---|---|
| Western vocals | Trinity |
| Guitar | Trinity |
| Keyboard/piano | Trinity |
| Indian vocals | Lucknow Gharana |

Each course stores its certifying body and exam level. A level such as "Grade 3" is the name of the exam a student is preparing for, not a mark the app gives them.

Recordings are private files opened through links that expire, so a forwarded link stops working.

## Data model

### People and classes

![Tables for people, batches, sessions and attendance](diagrams/10-data-people.svg)

- **A solo class is a batch with one seat and no center.** Scheduling, attendance and shares then work the same way for both types.
- **Private remarks have their own table.** Access rules here hide whole rows, not single columns, so a remark stored with attendance would be visible to parents.
- `change_requests` also links to `attendance`, the class being missed. That line is left out to keep the drawing readable.
- `sessions.teacher_id` is separate from the batch's teacher, so a substitute gets credit for the class they took.

### Money

![Tables for invoices, payments, ledger and payouts](diagrams/11-data-money.svg)

Amounts are stored in paise as whole numbers, which avoids rounding errors. `share_rules` holds one hourly rate per teacher for group and one for solo. Each has a start date, so changing a teacher's rate does not alter past months.

### Learning and reports

![Tables for courses, lessons, assignments and reports](diagrams/12-data-learning.svg)

Three smaller tables are not drawn: `centers`, `devices` (push tokens) and `messages` (every push and WhatsApp, with delivery status and retries).

## Messages

| When | Who | Push | WhatsApp |
|---|---|---|---|
| Registration approved | Parent | Yes | Yes |
| Fee due | Parent | Yes | Yes |
| Fee late | Parent | Yes | Yes |
| Payment received | Parent | Yes | Yes |
| Make-up or reschedule answered | Parent, teacher | Yes | Parent only |
| Request for a class within 24 hours | Teacher, admin | Yes | No |
| Waitlist seat opens | Parent | Yes | No |
| Homework or recording added | Parent | Yes | No |
| Monthly report ready | Parent | Yes | Yes |
| Class log incomplete | Teacher | Yes | No |
| Confirm month's classes | Teacher | Yes | No |
| New registration or request | Admin | Yes | No |

WhatsApp is kept for messages a parent must not miss, because each one costs money. Meta has to approve the wording of each template in advance.

**Fee due**

> Hi! 😃 A gentle reminder to submit the fees for {{month}} for {{student}}: ₹{{amount}} for 4 classes. Please pay by {{due_date}}. A fine of ₹200 applies to late payment. Pay in the app, or in cash to your teacher. Thank you. 😃

**Fee late**

> Hi! The {{month}} fee for {{student}} was due on {{due_date}}. The amount is now ₹{{total}}, including the ₹200 late fine. Please pay in the app, or in cash to your teacher.

Two lines from the current message are gone. Bank details are replaced by the pay button, and "ignore if already paid" is not needed because paid families are not messaged.

## Privacy and app store rules

- **Children's data:** India's DPDP rules on verifiable parental consent are reported to apply from 13 May 2027. Registration should record the guardian's consent, with date and wording, from the first version. Have a lawyer confirm the exact method.
- **App stores:** classes held in person are paid for outside Apple's and Google's billing, so Razorpay is allowed. Apple treats *live online group classes* differently and requires its own billing. Selling recorded courses separately would also need a fresh check.

## Running costs

| Item | Cost | Source |
|---|---|---|
| Supabase Pro + own domain + test system | $25 + $10 + $10 a month | Supabase pricing page |
| Razorpay | 2% + GST, so ₹23.60 per ₹1,000 | Razorpay blog |
| WhatsApp messages | About ₹70 to ₹90 a month, for 3 messages to each of 200 students | Reseller blogs, which disagree |
| AI report | About $2.20 a month for 200 students | Calculated from Anthropic prices, assuming 3,000 tokens in and 500 out |

Razorpay settles in two working days. App store developer fees, sign-in codes, email sending and Sentry are extra and not priced here.

## Build order

1. **Foundation:** sign-in, roles, centers, batches, student import, onboarding.
2. **Class day:** calendar, attendance, class log, teacher reminders.
3. **Money:** invoices, Razorpay, cash, late fees, ledger, month-end lock.
4. **WhatsApp:** connect the message templates. Apply to Meta during step 1, since approval is outside your control.
5. **Requests:** make-up and reschedule.
6. **Learning:** beginner list first, then certified courses.
7. **Monthly report:** last, because it needs a month of real remarks.

Steps 1 to 4 are enough to replace the current WhatsApp process.

## Agreed rules

| Rule | Decision |
|---|---|
| Certification | Trinity for Western vocals, guitar and keyboard/piano; Lucknow Gharana for Indian vocals |
| Group make-ups | Up to 4 a month |
| Solo reschedules | Up to 2 a month |
| Latest request | 1 hour before class |
| Group teacher pay | ₹500 an hour |
| Solo teacher pay | Custom rate per teacher |
| Late fine | ₹200 |
| Login | Phone number and code, with email as backup |

## Defaults

The school has not confirmed these. The app will be built this way unless you say otherwise.

| Topic | Default |
|---|---|
| Solo student does not turn up | Teacher is paid. Not paid if the class was moved in time |
| Month with 5 class days | No regular class on the fifth; used for make-ups |
| Unused make-up | Expires 30 days after the missed class |
| Fee due date | The month's first class; late from the next day |
| Joining mid-month | Pay only for the classes left that month |
| Certified course content | Uploaded by the admin |
| Name on the Indian vocals certificate | "Lucknow Gharana", until the issuing institution is confirmed |
| One-on-one location | The student's home |
| Monthly report approval | The student's teacher |
| Razorpay's 2% charge | Paid by the school |

Timings in the flowcharts (30 minutes, 2 hours, 3 days) are also defaults. The admin can change them in settings.

## Not verified

- Whether Razorpay will accept an individual's savings account, or needs a registered business. Check this first, because the whole online payment route depends on it.
- Meta's official WhatsApp price for India.
- Whether the school's current WhatsApp number can be moved to the business platform without losing its chats.
- Whether Razorpay's React Native package works with the current Expo version. It needs a test build.

## Sources

- [Supabase regions](https://supabase.com/docs/guides/platform/regions), [pricing](https://supabase.com/pricing), [custom domains](https://supabase.com/docs/guides/platform/custom-domains) and [the India block](https://supabase.com/blog/navigating-regional-network-blocks)
- [Razorpay fees](https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/), [webhooks](https://razorpay.com/docs/webhooks/) and [settlements](https://razorpay.com/docs/payments/settlements/)
- [WhatsApp pricing rules](https://developers.facebook.com/docs/whatsapp/pricing), with rupee rates from [Interakt](https://www.interakt.shop/whatsapp-business-api/whatsapp-business-api-pricing/) and [AiSensy](https://m.aisensy.com/blog/whatsapp-api-new-pricing/)
- [Apple review guidelines 3.1.3](https://developer.apple.com/app-store/review/guidelines/) and [Google Play payments policy](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en)
- [DPDP rules overview](https://www.dpdpa.com/blogs/dpdpa_education_sector_schools_colleges_universities_guide.html)
- [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing)
