import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { midnight, monthKey, nearIn } from '../data/dates';
import { batchOf, by, classesOf, familyOf, first, studentOf, type State } from '../data/store';
import type { Assignment, Mark, Session, Track } from '../data/types';
import { ahead, inText, marked, TRACK } from './theme';
import type { Key } from './Keys';
import { useLive } from './useLive';

/** Everything a parent screen needs about the child on show. */
export function useChild() {
  const s = useLive();
  const mine = s.me?.role === 'parent' ? familyOf(s, s.me.id) : [];
  const e = mine.find((x) => x.id === s.child) ?? mine[0];
  const names = mine.map((x) => {
    const n = first(studentOf(s, x.id).name);
    const twice = mine.filter((y) => y.studentId === x.studentId).length > 1;
    return { id: x.id, label: twice ? `${n}, ${inText(batchOf(s, x).track)}` : n };
  });
  if (!e) return { s, names, e: undefined };
  const b = batchOf(s, e);
  return { s, names, e, b, t: TRACK[b.track], name: first(studentOf(s, e.id).name), classes: classesOf(s, e.id) };
}

export type Status = 'Attended' | 'Missed' | 'Coming up' | 'Change requested' | 'Moved' | 'Not marked yet';
export function statusOf(mark: Mark, c: Session, now = Date.now()): Status {
  if (mark === 'moved') return 'Moved';
  if (mark === 'present') return 'Attended';
  if (mark === 'absent') return 'Missed';
  if (c.start > now) return mark === 'requested' ? 'Change requested' : 'Coming up';
  return 'Not marked yet';
}
/** A class as a piano key. Tall: it has happened. Middle: coming up. Short: missed or moved. Black once it is marked (lit, in the evening). */
export function asKey(a: { mark: Mark; session: Session }, track: Track, onPage?: boolean): Key {
  const st = statusOf(a.mark, a.session);
  const day = String(new Date(a.session.start).getDate());
  const { color } = TRACK[track];
  const look = st === 'Attended' ? { size: 1, ...marked(color) } : st === 'Missed' ? { size: 0.42, ...marked(color), lit: false } : { size: st === 'Moved' ? 0.42 : st === 'Not marked yet' ? 1 : 0.66, ...ahead(onPage ? color : undefined) };
  return { id: a.session.id, track, label: day, hint: `${day}, ${st}`, ...look };
}
export const nextClass = (list: ReturnType<typeof classesOf>, now = Date.now()) => list.find((a) => a.session.start > now && a.mark !== 'moved');
/** Homework is for the next class, even when that class has moved. */
export const dueOf = (a: Assignment, classes?: ReturnType<typeof classesOf>) => nextClass(classes ?? [])?.session.start ?? a.due;
/** "before Tuesday", or "before today's class". */
export const beforeClass = (a: Assignment, classes?: ReturnType<typeof classesOf>, now = Date.now()) => {
  const day = nearIn(dueOf(a, classes), now);
  return `before ${day === 'today' ? "today's class" : day}`;
};
/** The time, kept up to date to the minute and whenever the app is opened again. */
export function useNow() {
  const [now, set] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => set(Date.now());
    const t = setInterval(tick, 60_000);
    const back = AppState.addEventListener('change', (x) => { if (x === 'active') tick(); });
    return () => { clearInterval(t); back.remove(); };
  }, []);
  return now;
}

type Classes = ReturnType<typeof classesOf>;
type Entry = Classes[number];
/** What Home is about right now: the class ahead, the one going on, the one just finished, or practice. */
export type Day = { kind: 'before' | 'during' | 'after'; a: Entry } | { kind: 'quiet' };
export function dayOf(classes: Classes, now: number): Day {
  const on = classes.filter((a) => a.mark !== 'moved');
  const end = (a: Entry) => a.session.start + a.session.minutes * 60_000;
  const today = on.find((a) => midnight(a.session.start) === midnight(now) && end(a) > now);
  if (today) return { kind: today.session.start > now ? 'before' : 'during', a: today };
  // Its notes stay up for the rest of that day and the next one.
  const last = on.filter((a) => end(a) <= now).at(-1);
  return last && midnight(now) - midnight(last.session.start) < 1.5 * 86_400_000 ? { kind: 'after', a: last } : { kind: 'quiet' };
}
/** Preview only: a moment when Home would look like that. */
export function peekAt(classes: Classes, kind: 'quiet' | 'before' | 'after', now: number) {
  const next = nextClass(classes, now);
  if (kind === 'before') return next ? next.session.start - 3 * 3_600_000 : now;
  if (kind === 'after') {
    const last = classes.filter((a) => a.session.logged && a.mark === 'present' && a.session.start < now).at(-1);
    return last ? last.session.start + (last.session.minutes + 30) * 60_000 : now;
  }
  for (let d = 0; d < 21; d++) {
    const noon = midnight(now) + d * 86_400_000 + 12 * 3_600_000;
    if (dayOf(classes, noon).kind === 'quiet') return noon;
  }
  return now;
}
export const inMonth = (list: ReturnType<typeof classesOf>, month: string) => list.filter((a) => monthKey(a.session.start) === month);
export const daysUntil = (t: number) => Math.round((midnight(t) - midnight(Date.now())) / 86_400_000);
export const teacherOf = (s: State, id: string) => by(s.teachers, id).name;
