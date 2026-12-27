// Sample school. Every name, number and amount here is invented, except the agreed rules in store.ts.
import { DAY, HOUR, midnight, monthKey, shiftMonth } from './dates';
import type { Assignment, Attendance, Batch, Center, Course, Enrolment, Guardian, Invoice, Material, Registration, Remark, Report, Request, Session, Slot, Student, Teacher } from './types';

export const NOW = Date.now();
const today = new Date(NOW).getDay();
const wd = (n: number) => (today + n + 7) % 7;
const day = (n: number, h: number, m = 0) => midnight(NOW + n * DAY) + h * HOUR + m * 60_000;

export const centers: Center[] = [{ id: 'c1', name: 'Ballygunge' }, { id: 'c2', name: 'Salt Lake' }];
export const teachers: Teacher[] = [
  { id: 't1', name: 'Rohan Mitra', phone: '9000000002', tracks: ['guitar', 'keys'], soloRate: 800 },
  { id: 't2', name: 'Ishita Roy', phone: '9000000004', tracks: ['indian'], soloRate: 950 },
  { id: 't3', name: 'Daniel Gomes', phone: '9000000005', tracks: ['western', 'keys'], soloRate: 700 },
];
export const guardians: Guardian[] = [
  { id: 'g1', name: 'Meera Dutta', phone: '9000000001', email: 'meera@example.com' },
  ...['Farah Khan', 'Suresh Iyer', 'Nandini Pal', 'Joseph Mathew', 'Ritu Agarwal', 'Tapan Ghosh', 'Leela Nair', 'Vikram Bose'].map((name, i) => ({ id: `g${i + 2}`, name, phone: `90000001${10 + i}`, email: `family${i + 2}@example.com` })),
];
const kid = (id: string, guardianId: string, name: string, dob: string): Student => ({ id, guardianId, name, dob });
export const students: Student[] = [
  kid('s1', 'g1', 'Aanya', '2015-04-18'), kid('s2', 'g1', 'Kabir', '2012-09-02'),
  kid('s3', 'g2', 'Zoya Khan', '2014-01-22'), kid('s4', 'g3', 'Arjun Iyer', '2013-07-09'), kid('s5', 'g4', 'Tara Pal', '2016-03-30'),
  kid('s6', 'g5', 'Noel Mathew', '2011-11-14'), kid('s7', 'g6', 'Diya Agarwal', '2014-08-05'), kid('s8', 'g7', 'Ishaan Ghosh', '2015-12-19'),
  kid('s9', 'g8', 'Maya Nair', '2010-06-27'), kid('s10', 'g9', 'Rehan Bose', '2012-02-11'),
];
export const batches: Batch[] = [
  { id: 'b1', track: 'guitar', level: 'beginner', mode: 'group', teacherId: 't1', centerId: 'c1', weekday: wd(2), time: '17:30', minutes: 60, capacity: 6, bring: 'your guitar, a pick and your song sheet' },
  { id: 'b2', track: 'guitar', level: 'beginner', mode: 'group', teacherId: 't1', centerId: 'c2', weekday: wd(0), time: '10:00', minutes: 60, capacity: 6 },
  { id: 'b3', track: 'keys', level: 'intermediate', mode: 'solo', teacherId: 't1', weekday: wd(1), time: '18:00', minutes: 60, capacity: 1, bring: 'the keyboard set up and your Trinity book' },
  { id: 'b4', track: 'guitar', level: 'beginner', mode: 'group', teacherId: 't1', centerId: 'c1', weekday: wd(4), time: '16:00', minutes: 90, capacity: 6 },
  { id: 'b5', track: 'indian', level: 'beginner', mode: 'group', teacherId: 't2', centerId: 'c1', weekday: wd(3), time: '17:00', minutes: 60, capacity: 8 },
  { id: 'b6', track: 'western', level: 'intermediate', mode: 'group', teacherId: 't3', centerId: 'c2', weekday: wd(0), time: '18:30', minutes: 60, capacity: 5 },
  { id: 'b7', track: 'indian', level: 'intermediate', mode: 'solo', teacherId: 't2', weekday: wd(5), time: '11:00', minutes: 60, capacity: 1 },
  { id: 'b8', track: 'keys', level: 'beginner', mode: 'group', teacherId: 't1', centerId: 'c1', weekday: wd(-1), time: '16:30', minutes: 60, capacity: 6 },
];
const en = (id: string, studentId: string, batchId: string, fee: number): Enrolment => ({ id, studentId, batchId, fee });
export const enrolments: Enrolment[] = [
  en('e1', 's1', 'b1', 1800), en('e2', 's2', 'b3', 4000), en('e3', 's3', 'b1', 1800), en('e4', 's4', 'b2', 1800), en('e5', 's5', 'b5', 1600),
  en('e6', 's6', 'b6', 2200), en('e7', 's7', 'b8', 1800), en('e8', 's8', 'b2', 1800), en('e9', 's9', 'b7', 4500), en('e10', 's10', 'b8', 1800), en('e11', 's7', 'b4', 1800),
];

const thisMonth = monthKey(NOW);
const FLOW = ['Warm-up and posture, then a new chord change at 60 bpm.', 'Revised last week, then clapped the rhythm before playing it.', 'Played the first half together, then in pairs.', 'Slow practice with a metronome and one new pattern.'];
export const sessions: Session[] = [];
export const attendance: Attendance[] = [];
/** Four classes a month on the batch's weekday. A fifth is left free for make-ups. */
export function makeSessions(b: Batch, months: string[]): Session[] {
  const out: Session[] = [];
  for (const month of months) {
    const [y, m] = month.split('-').map(Number);
    const [h, min] = b.time.split(':').map(Number);
    let n = 0;
    for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
      const start = new Date(y, m - 1, d, h, min).getTime();
      if (new Date(start).getDay() !== b.weekday || (n >= 4)) continue;
      const id = `${b.id}-${month}-${++n}`;
      const past = midnight(start) < midnight(NOW);
      const logged = past && !(b.id === 'b8' && midnight(start) === midnight(NOW - DAY));
      out.push({ id, batchId: b.id, teacherId: b.teacherId, start, minutes: b.minutes, logged, ...(logged && { flow: FLOW[n - 1] ?? FLOW[0], homework: 'Ten minutes a day on the new part.' }), ...(month < thisMonth && { confirmed: 'taken' as const }) });
    }
  }
  return out;
}
export const MONTHS = [shiftMonth(thisMonth, -1), thisMonth, shiftMonth(thisMonth, 1)];
for (const b of batches) {
  const made = makeSessions(b, MONTHS);
  sessions.push(...made);
  made.forEach((c, i) => {
    for (const e of enrolments.filter((x) => x.batchId === b.id)) attendance.push({ sessionId: c.id, enrolmentId: e.id, mark: !c.logged ? 'expected' : (Number(e.id.slice(1)) + i) % 7 === 3 ? 'absent' : 'present' });
  });
}
export const slots: Slot[] = [[2, 15], [4, 18], [5, 17], [8, 16], [9, 18]].map(([d, h], i) => ({ id: `sl${i}`, teacherId: 't1', start: day(d, h), minutes: 60 }))
  .concat([[3, 11], [6, 12]].map(([d, h], i) => ({ id: `sk${i}`, teacherId: 't2', start: day(d, h), minutes: 60 })));

const upcoming = (batchId: string) => sessions.filter((s) => s.batchId === batchId && s.start > NOW).sort((a, b) => a.start - b.start);
export const requests: Request[] = [
  { id: 'r1', kind: 'makeup', enrolmentId: 'e3', fromId: upcoming('b1')[0].id, toSessionId: upcoming('b4')[0].id, at: NOW - 5 * HOUR, status: 'pending' },
  { id: 'r2', kind: 'reschedule', enrolmentId: 'e9', fromId: upcoming('b7')[0].id, toSlotId: 'sk0', at: NOW - 20 * HOUR, status: 'pending' },
];
for (const r of requests) attendance.find((a) => a.sessionId === r.fromId && a.enrolmentId === r.enrolmentId)!.mark = 'requested';

export const remarks: Remark[] = [
  { sessionId: sessions.find((s) => s.batchId === 'b1' && s.logged && monthKey(s.start) === thisMonth)?.id ?? '', enrolmentId: 'e1', text: 'Good ear. Rushes the chorus when nervous.' },
];
export const materials: Material[] = [
  { id: 'm1', track: 'guitar', title: 'Ode to Joy', kind: 'song', recording: 'ode', teacherId: 't1' },
  { id: 'm2', track: 'guitar', title: 'C major scale, slow', kind: 'exercise', recording: 'scale', teacherId: 't1' },
  { id: 'm3', track: 'indian', title: 'Sargam in Bilawal', kind: 'exercise', recording: 'sargam', teacherId: 't2' },
  { id: 'm4', track: 'keys', title: 'Ode to Joy, right hand', kind: 'song', recording: 'ode-keys', teacherId: 't1' },
  { id: 'm5', track: 'western', title: 'Five-note warm-up', kind: 'exercise', recording: 'sargam', teacherId: 't3' },
];
export const assignments: Assignment[] = [
  { id: 'a1', materialId: 'm1', enrolmentId: 'e1', note: 'First two lines only. Keep the beat steady before you add speed.', due: upcoming('b1')[0].start, practised: false },
  { id: 'a2', materialId: 'm2', enrolmentId: 'e1', note: 'Up and down twice, once a day.', due: upcoming('b1')[0].start, practised: true },
  { id: 'a3', materialId: 'm4', enrolmentId: 'e2', note: 'Curved fingers. Listen to the recording first.', due: upcoming('b3')[0].start, practised: false },
];
const L = (m: number, items: [string, 'Watch' | 'Read' | 'Practise'][]) => items.map(([title, kind], i) => ({ id: `l${m}-${i}`, title, kind }));
export const courses: Course[] = [
  { track: 'keys', body: 'Trinity', level: 'Grade 2', modules: [
    { title: 'Scales and hand position', lessons: L(1, [['Hands together in G major', 'Watch'], ['Reading key signatures', 'Read'], ['G and F major, two octaves', 'Practise']]) },
    { title: 'Your three exam pieces', lessons: L(2, [['Choosing your pieces', 'Read'], ['Piece one, phrase by phrase', 'Practise'], ['Piece two, left hand', 'Practise'], ['Playing it as one story', 'Watch']]) },
    { title: 'Aural and exam day', lessons: L(3, [['Clapping back a rhythm', 'Practise'], ['What happens in the room', 'Watch'], ['A full run-through', 'Practise']]) },
  ] },
  { track: 'western', body: 'Trinity', level: 'Grade 3', modules: [{ title: 'Breath and tone', lessons: L(4, [['Where the breath sits', 'Watch'], ['Long notes', 'Practise']]) }] },
  { track: 'guitar', body: 'Trinity', level: 'Grade 1', modules: [{ title: 'Reading and picking', lessons: L(5, [['Notes on the first string', 'Read'], ['Alternate picking', 'Practise']]) }] },
  { track: 'indian', body: 'Lucknow Gharana', level: 'First year', modules: [{ title: 'Swar and sargam', lessons: L(6, [['Finding your Sa', 'Watch'], ['Alankar in three speeds', 'Practise']]) }] },
];
export const progress: Record<string, string[]> = { e2: ['l1-0', 'l1-1', 'l1-2', 'l2-0', 'l2-1'], e9: ['l6-0'], e6: ['l4-0'] };

// Next month's invoices go out five days early.
const billing = new Date(NOW).getDate() >= 26 ? shiftMonth(thisMonth, 1) : thisMonth;
const last = shiftMonth(billing, -1);
export const invoices: Invoice[] = enrolments.flatMap((e, i) => {
  const first = (month: string) => Math.min(...sessions.filter((s) => s.batchId === e.batchId && monthKey(s.start) === month).map((s) => s.start));
  const due = first(billing);
  const cash = i % 3 === 2;
  const paidNow = ['e2', 'e5', 'e8'].includes(e.id);
  return [
    { id: `i-${e.id}-${last}`, enrolmentId: e.id, month: last, amount: e.fee, fine: 0, due: first(last), ...(e.id === 'e10' ? { fine: 200 } : { paid: { method: cash ? ('cash' as const) : ('online' as const), on: first(last) - DAY, by: cash ? batches.find((b) => b.id === e.batchId)!.teacherId : undefined } }) },
    { id: `i-${e.id}-${billing}`, enrolmentId: e.id, month: billing, amount: e.fee, fine: !paidNow && NOW > midnight(due) + DAY ? 200 : 0, due, ...(paidNow && { paid: { method: 'online' as const, on: NOW - DAY } }) },
  ];
});
const prev = shiftMonth(thisMonth, -1);
export const reports: Report[] = [
  { id: 'p1', enrolmentId: 'e1', month: prev, approved: true, body: 'Aanya came to most of her classes this month and is settling in well. She learned to change between two chords without stopping, and her ear is a real strength: she often hears a wrong note before anyone points it out.\n\nAt home, ten quiet minutes a day will help more than one long session. Ask her to play slowly enough that the beat never wobbles.' },
  { id: 'p2', enrolmentId: 'e2', month: prev, approved: true, body: 'Kabir finished the first part of his Trinity course and has started on his exam pieces. His hands are working together more easily, and he is reading ahead instead of note by note.\n\nThe left hand in his second piece needs patience. Five minutes on that alone, before anything else, would be ideal.' },
  { id: 'p3', enrolmentId: 'e1', month: thisMonth, approved: false, body: 'Aanya has worked on Ode to Joy this month and can now play the first two lines from memory. She plays with confidence in class, and we are practising keeping an even pace in the chorus.\n\nAt home, playing along with the recording at half speed will help her keep that steady beat.' },
];
export const registrations: Registration[] = [
  { id: 'n1', name: 'Vihaan Sarkar', dob: '2016-05-11', guardian: 'Pooja Sarkar', phone: '9000000120', email: 'pooja@example.com', reference: 'A friend in the guitar batch', track: 'guitar', mode: 'group', batchId: 'b4', status: 'waiting' },
  { id: 'n2', name: 'Anika Rao', dob: '2011-10-03', guardian: 'Kiran Rao', phone: '9000000121', email: 'kiran@example.com', reference: 'Instagram', track: 'indian', mode: 'solo', address: '14 Lake Road', preferred: 'Weekday evenings', status: 'waiting' },
];
