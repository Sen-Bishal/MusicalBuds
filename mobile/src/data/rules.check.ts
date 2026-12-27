// Checks the agreed school rules against the sample data. Run: npm run check
import { HOUR, monthKey, rupees, shiftMonth } from './dates';
import { blocked, by, canClose, classesOf, options, payFor, seatsLeft, total, useSchool } from './store';

let bad = 0;
const ok = (name: string, v: boolean) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', name); };
const S = useSchool.getState;
const month = monthKey(Date.now());

ok('money uses Indian grouping', rupees(120000) === '₹1,20,000' && rupees(1800) === '₹1,800' && rupees(500) === '₹500' && rupees(12345678) === '₹1,23,45,678');
ok('wrong number cannot sign in', S().signIn('9999999999') === undefined && !S().me);
S().signIn('9000000001');
const next = () => classesOf(S(), 'e1').find((a) => a.session.start > Date.now() && a.mark === 'expected')!.session;
const c = next();
ok('no change inside 1 hour', !!blocked(S(), 'e1', c, c.start - HOUR + 1));
ok('change allowed before that', !blocked(S(), 'e1', c, c.start - HOUR));
const opts = options(S(), 'e1', c);
ok('make-ups are the same instrument and level, other batches', opts.length > 0 && opts.every((o) => 'sessionId' in o && by(S().batches, by(S().sessions, o.sessionId).batchId).track === 'guitar' && by(S().sessions, o.sessionId).batchId !== c.batchId));
const o = opts[0] as { sessionId: string };
const target = () => by(S().sessions, o.sessionId);
const before = seatsLeft(S(), target());
S().ask({ kind: 'makeup', enrolmentId: 'e1', fromId: c.id, toSessionId: o.sessionId });
ok('a pending request holds one seat', seatsLeft(S(), target()) === before - 1);
const r = S().requests.at(-1)!;
S().answer(r.id, true);
ok('once confirmed the seat stays taken, counted once', seatsLeft(S(), target()) === before - 1);
ok('the child is now in the make-up class', classesOf(S(), 'e1').some((a) => a.sessionId === o.sessionId && a.makeup));
for (let i = 0; i < 3; i++) S().ask({ kind: 'makeup', enrolmentId: 'e1', fromId: c.id, toSessionId: o.sessionId });
ok('a fifth make-up in a month is refused', !!blocked(S(), 'e1', c));

const k = classesOf(S(), 'e2').filter((a) => a.session.start > Date.now() && monthKey(a.session.start) === monthKey(classesOf(S(), 'e2').find((x) => x.session.start > Date.now())!.session.start));
const kc = k[0].session;
const slot = options(S(), 'e2', kc)[0] as { slotId: string; start: number };
S().ask({ kind: 'reschedule', enrolmentId: 'e2', fromId: kc.id, toSlotId: slot.slotId });
ok('a slot on hold is not offered twice', !options(S(), 'e2', kc).some((x) => 'slotId' in x && x.slotId === slot.slotId));
S().answer(S().requests.at(-1)!.id, false, 'Teacher away');
ok('turned down: class stays, slot is free again', by(S().sessions, kc.id).start === kc.start && options(S(), 'e2', kc).some((x) => 'slotId' in x && x.slotId === slot.slotId));
S().ask({ kind: 'reschedule', enrolmentId: 'e2', fromId: kc.id, toSlotId: slot.slotId });
S().answer(S().requests.at(-1)!.id, true);
ok('confirmed reschedule moves the class', by(S().sessions, kc.id).start === slot.start);
S().requests.push({ id: 'x', kind: 'reschedule', enrolmentId: 'e2', fromId: kc.id, at: 0, status: 'pending' });
ok('a third solo reschedule in a month is refused', !!blocked(S(), 'e2', by(S().sessions, kc.id)));

const last = shiftMonth(month, -1);
const p = payFor(S(), 't1', last);
ok('teacher share = group hours x 500 + solo hours x own rate', p.share === p.group * 500 + p.solo * 800 && p.group > 0 && p.solo > 0);
const open = S().invoices.find((i) => !i.paid && i.enrolmentId === 'e1')!;
const cash = payFor(S(), 't1', month).cash;
S().pay(open.id, 'cash', 't1');
S().pay(open.id, 'cash', 't1');
ok('cash is counted once against the teacher', payFor(S(), 't1', month).cash === cash + total(open));
ok('this month cannot be closed yet, last month can', !canClose(S(), month) && canClose(S(), last));
S().close(last);
S().setRate('t1', 5000);
ok('a closed month ignores later rate changes', payFor(S(), 't1', last).share === p.share);

S().admit('n1', { fee: 1800, batchId: 'b4' });
ok('approved family can sign in', S().signIn('9000000120')?.role === 'parent');
const inv = S().invoices.at(-1)!;
const left = Math.min(4, S().sessions.filter((x) => x.batchId === 'b4' && x.start > Date.now() && monthKey(x.start) === inv.month).length);
ok('first fee covers only the classes left', inv.amount === (1800 * left) / 4);
const n = S().sessions.length;
S().admit('n2', { fee: 4000, solo: { teacherId: 't2', weekday: 2, time: '18:00' } });
ok('one-to-one approval creates its classes', S().sessions.length > n && !!S().signIn('9000000121'));
if (bad) throw new Error(`${bad} rule checks failed`);
