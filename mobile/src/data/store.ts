import { create } from 'zustand';
import { DAY, HOUR, isDark, midnight, monthKey } from './dates';
import * as seed from './seed';
import type { Attendance, Batch, Enrolment, Invoice, Mark, Method, Mode, Registration, Request, Role, Session } from './types';

// Agreed rules from the system design.
export const RULES = { makeups: 4, reschedules: 2, noticeMs: HOUR, makeupWindowDays: 30, groupRate: 500, fine: 200 };

type Me = { role: Role; id: string };
type LogInput = { marks: Record<string, Mark>; flow: string; homework: string; remarks: Record<string, string>; cash: string[] };

export type Pay = { lines: { c: Session; mode: Mode; amount: number }[]; group: number; solo: number; rate: number; share: number; cash: number; net: number; open: number };

const copy = <X,>(x: X): X => JSON.parse(JSON.stringify(x));
const fresh = () => copy({
  centers: seed.centers, teachers: seed.teachers, guardians: seed.guardians, students: seed.students, batches: seed.batches, enrolments: seed.enrolments, sessions: seed.sessions, attendance: seed.attendance,
  slots: seed.slots, requests: seed.requests, remarks: seed.remarks, materials: seed.materials, assignments: seed.assignments, courses: seed.courses, progress: seed.progress, invoices: seed.invoices, reports: seed.reports, registrations: seed.registrations,
  closed: {} as Record<string, Record<string, Pay>>,
});
type Data = ReturnType<typeof fresh>;
export type State = Data & {
  me?: Me;
  /** The enrolment a parent is looking at. A child with two instruments has two. */
  child?: string;
  /** The look: by the clock, or chosen. */
  look: 'auto' | 'day' | 'evening';
  evening: boolean;
  /** Preview only: see Home as it is on another kind of day. */
  peek?: 'quiet' | 'before' | 'after';
  setLook: (look: State['look']) => void;
  setEvening: (on: boolean) => void;
  setPeek: (p?: State['peek']) => void;
  setPhoto: (teacherId: string, photo: string) => void;
  signIn: (phone: string) => Me | undefined;
  signOut: () => void;
  startOver: () => void;
  setChild: (id: string) => void;
  ask: (r: Pick<Request, 'kind' | 'enrolmentId' | 'fromId' | 'toSessionId' | 'toSlotId'>) => void;
  answer: (id: string, yes: boolean, reason?: string) => void;
  logClass: (sessionId: string, x: LogInput) => void;
  confirmClass: (sessionIds: string | string[], v: 'taken' | 'not', reason?: string) => void;
  pay: (invoiceId: string, method: Method, by?: string) => void;
  waive: (invoiceId: string) => void;
  practise: (assignmentId: string) => void;
  toggleLesson: (enrolmentId: string, lessonId: string) => void;
  assign: (x: { title: string; kind: 'song' | 'exercise'; batchId: string; note: string; recording?: string }) => void;
  saveReport: (id: string, body: string) => void;
  register: (r: Omit<Registration, 'id' | 'status'>) => void;
  admit: (id: string, x: { fee: number; batchId?: string; solo?: { teacherId: string; weekday: number; time: string } }) => void;
  turnAway: (id: string) => void;
  setRate: (teacherId: string, rate: number) => void;
  close: (month: string) => void;
};

let n = 0;
const id = (p: string) => `${p}${Date.now().toString(36)}${n++}`;

export const useSchool = create<State>((set, get) => ({
  ...fresh(),
  look: 'auto',
  evening: isDark(),
  setLook: (look) => set({ look, evening: look === 'auto' ? isDark() : look === 'evening' }),
  setEvening: (evening) => { if (get().evening !== evening) set({ evening }); },
  setPeek: (peek) => set({ peek }),
  setPhoto: (tid, photo) => set((s) => ({ teachers: s.teachers.map((t) => (t.id === tid ? { ...t, photo } : t)) })),
  signIn: (phone) => {
    const s = get();
    const t = s.teachers.find((x) => x.phone === phone);
    const g = s.guardians.find((x) => x.phone === phone);
    const me: Me | undefined = phone === '9000000003' ? { role: 'admin', id: 'admin' } : t ? { role: 'teacher', id: t.id } : g ? { role: 'parent', id: g.id } : undefined;
    set({ me, child: me?.role === 'parent' ? familyOf(s, me.id)[0]?.id : undefined });
    return me;
  },
  signOut: () => set({ me: undefined, child: undefined }),
  startOver: () => set({ ...fresh(), peek: undefined, me: undefined, child: undefined }),
  setChild: (child) => set({ child }),
  ask: (r) => set((s) => ({
    requests: [...s.requests, { ...r, id: id('r'), at: Date.now(), status: 'pending' }],
    attendance: s.attendance.map((a) => (a.sessionId === r.fromId && a.enrolmentId === r.enrolmentId ? { ...a, mark: 'requested' } : a)),
  })),
  answer: (rid, yes, reason) => set((s) => {
    const r = s.requests.find((x) => x.id === rid)!;
    const requests = s.requests.map((x) => (x.id === rid ? { ...x, status: yes ? ('confirmed' as const) : ('declined' as const), reason } : x));
    const setMark = (mark: Mark) => s.attendance.map((a) => (a.sessionId === r.fromId && a.enrolmentId === r.enrolmentId ? { ...a, mark } : a));
    if (!yes) return { requests, attendance: setMark('expected') };
    if (r.kind === 'makeup') return { requests, attendance: [...setMark('moved'), { sessionId: r.toSessionId!, enrolmentId: r.enrolmentId, mark: 'expected', makeup: true }] };
    const slot = s.slots.find((x) => x.id === r.toSlotId)!;
    return {
      requests,
      attendance: setMark('expected'),
      sessions: s.sessions.map((x) => (x.id === r.fromId ? { ...x, start: slot.start, minutes: slot.minutes } : x)),
      slots: s.slots.filter((x) => x.id !== slot.id),
    };
  }),
  logClass: (sid, x) => {
    const by = get().me?.id;
    set((s) => ({
      sessions: s.sessions.map((c) => (c.id === sid ? { ...c, logged: true, flow: x.flow, homework: x.homework } : c)),
      attendance: s.attendance.map((a) => (a.sessionId === sid && x.marks[a.enrolmentId] ? { ...a, mark: x.marks[a.enrolmentId] } : a)),
      remarks: [...s.remarks.filter((r) => r.sessionId !== sid), ...Object.entries(x.remarks).filter(([, t]) => t.trim()).map(([enrolmentId, text]) => ({ sessionId: sid, enrolmentId, text: text.trim() }))],
    }));
    x.cash.forEach((i) => get().pay(i, 'cash', by));
  },
  confirmClass: (ids, confirmed, reason) => set((s) => ({ sessions: s.sessions.map((c) => ((Array.isArray(ids) ? ids.includes(c.id) : c.id === ids) ? { ...c, confirmed, reason } : c)) })),
  pay: (iid, method, by) => set((s) => ({ invoices: s.invoices.map((i) => (i.id === iid && !i.paid ? { ...i, paid: { method, on: Date.now(), by } } : i)) })),
  waive: (iid) => set((s) => ({ invoices: s.invoices.map((i) => (i.id === iid ? { ...i, fine: 0 } : i)) })),
  practise: (aid) => set((s) => ({ assignments: s.assignments.map((a) => (a.id === aid ? { ...a, practised: !a.practised } : a)) })),
  toggleLesson: (e, l) => set((s) => {
    const done = s.progress[e] ?? [];
    return { progress: { ...s.progress, [e]: done.includes(l) ? done.filter((x) => x !== l) : [...done, l] } };
  }),
  assign: ({ title, kind, batchId, note, recording }) => set((s) => {
    const b = s.batches.find((x) => x.id === batchId)!;
    const m = { id: id('m'), track: b.track, title, kind, recording, teacherId: b.teacherId };
    const next = s.sessions.filter((c) => c.batchId === batchId && c.start > Date.now()).sort((a, z) => a.start - z.start)[0];
    return {
      materials: [m, ...s.materials],
      assignments: [...s.enrolments.filter((e) => e.batchId === batchId).map((e) => ({ id: id('a'), materialId: m.id, enrolmentId: e.id, note, due: next?.start ?? Date.now() + 7 * DAY, practised: false })), ...s.assignments],
    };
  }),
  saveReport: (rid, body) => set((s) => ({ reports: s.reports.map((r) => (r.id === rid ? { ...r, body, approved: true } : r)) })),
  register: (r) => set((s) => ({ registrations: [{ ...r, id: id('n'), status: 'waiting' }, ...s.registrations] })),
  admit: (rid, x) => set((s) => {
    const r = s.registrations.find((x) => x.id === rid)!;
    const registrations = s.registrations.map((y) => (y.id === rid ? { ...y, status: 'approved' as const } : y));
    const made: Batch | undefined = x.solo && { id: id('b'), track: r.track, level: 'beginner', mode: 'solo', minutes: 60, capacity: 1, ...x.solo };
    const b = made ?? by(s.batches, x.batchId ?? r.batchId);
    const sessions = made ? [...s.sessions, ...seed.makeSessions(made, seed.MONTHS.slice(1)).filter((c) => c.start > Date.now())] : s.sessions;
    const known = s.guardians.find((g) => g.phone === r.phone);
    const g = known ?? { id: id('g'), name: r.guardian, phone: r.phone, email: r.email };
    const st = { id: id('s'), guardianId: g.id, name: r.name, dob: r.dob };
    const e: Enrolment = { id: id('e'), studentId: st.id, batchId: b.id, fee: x.fee };
    const ahead = sessions.filter((c) => c.batchId === b.id && c.start > Date.now()).sort((a, z) => a.start - z.start);
    const month = monthKey(ahead[0]?.start ?? Date.now());
    // Joining mid-month: pay only for the classes left.
    const left = Math.min(4, ahead.filter((c) => monthKey(c.start) === month).length);
    return {
      registrations,
      sessions,
      batches: made ? [...s.batches, made] : s.batches,
      guardians: known ? s.guardians : [...s.guardians, g],
      students: [...s.students, st],
      enrolments: [...s.enrolments, e],
      attendance: [...s.attendance, ...ahead.map((c): Attendance => ({ sessionId: c.id, enrolmentId: e.id, mark: 'expected' }))],
      invoices: [...s.invoices, { id: id('i'), enrolmentId: e.id, month, amount: Math.round((x.fee * left) / 4), fine: 0, due: ahead[0]?.start ?? Date.now() }],
    };
  }),
  turnAway: (rid) => set((s) => ({ registrations: s.registrations.map((x) => (x.id === rid ? { ...x, status: 'declined' } : x)) })),
  setRate: (tid, soloRate) => set((s) => ({ teachers: s.teachers.map((t) => (t.id === tid ? { ...t, soloRate } : t)) })),
  // A closed month keeps the amounts it was closed with, whatever changes later.
  close: (month) => set((s) => (canClose(s, month) ? { closed: { ...s.closed, [month]: Object.fromEntries(s.teachers.map((t) => [t.id, payFor(s, t.id, month)])) } } : {})),
}));

// Lookups shared by screens. They take the whole state, so call them with useSchool() output.
export const by = <X extends { id: string }>(list: X[], i?: string) => list.find((x) => x.id === i)!;
export const batchOf = (s: Data, e: Enrolment): Batch => by(s.batches, e.batchId);
export const studentOf = (s: Data, enrolmentId: string) => by(s.students, by(s.enrolments, enrolmentId).studentId);
export const placeOf = (s: Data, b: Batch) => (b.centerId ? by(s.centers, b.centerId).name : 'at home');
export const familyOf = (s: Data, guardianId: string) => s.enrolments.filter((e) => by(s.students, e.studentId).guardianId === guardianId);
export const first = (name: string) => name.split(' ')[0];

/** Every class one student has, including make-ups in other batches. */
export function classesOf(s: Data, enrolmentId: string) {
  return s.attendance.filter((a) => a.enrolmentId === enrolmentId).map((a) => ({ ...a, session: by(s.sessions, a.sessionId) })).sort((a, b) => a.session.start - b.session.start);
}
export const rosterOf = (s: Data, sessionId: string) => s.attendance.filter((a) => a.sessionId === sessionId && a.mark !== 'moved' && a.mark !== 'requested');

export function seatsLeft(s: Data, c: Session) {
  const held = s.requests.filter((r) => r.status === 'pending' && r.toSessionId === c.id).length;
  return by(s.batches, c.batchId).capacity - rosterOf(s, c.id).length - held;
}
/** Why this class cannot be moved, or undefined if it can. */
export function blocked(s: Data, enrolmentId: string, c: Session, now = Date.now()): string | undefined {
  const mode = by(s.batches, c.batchId).mode;
  const limit = mode === 'group' ? RULES.makeups : RULES.reschedules;
  const used = s.requests.filter((r) => r.enrolmentId === enrolmentId && r.status !== 'declined' && monthKey(by(s.sessions, r.fromId).start) === monthKey(c.start)).length;
  if (c.start - now < RULES.noticeMs) return 'Changes close 1 hour before class.';
  if (used >= limit) return mode === 'group' ? `All ${limit} make-ups for this month are used.` : `Both reschedules for this month are used.`;
}
export function options(s: Data, enrolmentId: string, c: Session, now = Date.now()) {
  const b = by(s.batches, c.batchId);
  if (b.mode === 'solo') {
    const held = s.requests.filter((r) => r.status === 'pending').map((r) => r.toSlotId);
    return s.slots.filter((x) => x.teacherId === c.teacherId && x.start > now + HOUR && !held.includes(x.id)).map((x) => ({ slotId: x.id, start: x.start, teacherId: x.teacherId, centerId: undefined as string | undefined, seats: 1 }));
  }
  const mine = s.attendance.filter((a) => a.enrolmentId === enrolmentId).map((a) => a.sessionId);
  return s.sessions
    .filter((x) => { const y = by(s.batches, x.batchId); return x.batchId !== b.id && y.mode === 'group' && y.track === b.track && y.level === b.level && x.start > now + HOUR && x.start < c.start + RULES.makeupWindowDays * DAY && !mine.includes(x.id) && seatsLeft(s, x) > 0; })
    .sort((a, z) => a.start - z.start)
    .map((x) => ({ sessionId: x.id, start: x.start, teacherId: x.teacherId, centerId: by(s.batches, x.batchId).centerId, seats: seatsLeft(s, x) }));
}
export const total = (i: Invoice) => i.amount + i.fine;
export const isLate = (i: Invoice, now = Date.now()) => !i.paid && now >= midnight(i.due) + DAY;

/** What a teacher earned in a month and what is left to pay after the cash they already hold. */
export function payFor(s: Data, teacherId: string, month: string): Pay {
  const kept = s.closed[month]?.[teacherId];
  if (kept) return kept;
  const t = by(s.teachers, teacherId);
  const classes = s.sessions.filter((c) => c.teacherId === teacherId && monthKey(c.start) === month && midnight(c.start) <= Date.now());
  const line = (c: Session) => { const mode = by(s.batches, c.batchId).mode; return { c, mode, amount: c.confirmed === 'not' ? 0 : (c.minutes / 60) * (mode === 'group' ? RULES.groupRate : t.soloRate) }; };
  const lines = classes.map(line);
  const hours = (mode: string) => lines.filter((l) => l.mode === mode && l.c.confirmed !== 'not').reduce((a, l) => a + l.c.minutes / 60, 0);
  const share = lines.reduce((a, l) => a + l.amount, 0);
  const cash = s.invoices.filter((i) => i.paid?.method === 'cash' && i.paid.by === teacherId && monthKey(i.paid.on) === month).reduce((a, i) => a + total(i), 0);
  return { lines, group: hours('group'), solo: hours('solo'), rate: t.soloRate, share, cash, net: share - cash, open: classes.filter((c) => !c.confirmed).length };
}
/** A month closes once it is over and every class in it is confirmed. */
export const canClose = (s: Data, month: string, now = Date.now()) => !s.closed[month] && month < monthKey(now) && s.teachers.every((t) => payFor(s, t.id, month).open === 0);
