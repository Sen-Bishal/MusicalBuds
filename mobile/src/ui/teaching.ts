import { midnight } from '../data/dates';
import { batchOf, by, first, placeOf, rosterOf, studentOf, type State } from '../data/store';
import type { Session } from '../data/types';
import { TRACK } from './theme';
import { useLive } from './useLive';

/** What the signed-in teacher has to do. */
export function useTeaching() {
  const s = useLive();
  const now = Date.now();
  const mine = s.sessions.filter((c) => c.teacherId === s.me?.id).sort((a, b) => a.start - b.start);
  return {
    s,
    mine,
    toLog: mine.filter((c) => !c.logged && c.start < now),
    today: mine.filter((c) => midnight(c.start) === midnight(now) && c.start >= now),
    ahead: mine.filter((c) => c.start >= now && midnight(c.start) > midnight(now)),
    drafts: s.reports.filter((r) => !r.approved && batchOf(s, by(s.enrolments, r.enrolmentId)).teacherId === s.me?.id),
  };
}
/** "Aanya and Zoya" for small groups, a count for larger ones. */
export function whoIn(s: State, c: Session) {
  const names = rosterOf(s, c.id).map((a) => first(studentOf(s, a.enrolmentId).name));
  return !names.length ? 'No students yet' : names.length > 3 ? `${names.length} students` : names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
export function classLabel(s: State, c: Session) {
  const b = by(s.batches, c.batchId);
  return { b, t: TRACK[b.track], title: b.mode === 'solo' ? `${TRACK[b.track].name}, one to one` : `${TRACK[b.track].name} group`, place: placeOf(s, b) };
}
