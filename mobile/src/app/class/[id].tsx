import { useLocalSearchParams, useRouter } from 'expo-router';
import { clock, dayDate, near } from '../../data/dates';
import { blocked, by, placeOf } from '../../data/store';
import { statusOf, teacherOf, useChild } from '../../ui/child';
import { Button, Gap, Row, Section, T } from '../../ui/kit';
import { Portrait } from '../../ui/Portrait';
import { Sheet } from '../../ui/Sheet';

export default function ClassPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { s, e, classes } = useChild();
  const a = classes?.find((x) => x.session.id === id);
  if (!e || !a) return <Sheet title="Class not found"><T soft>It may have been moved. Look in Classes for the new time.</T></Sheet>;
  const c = a.session;
  const b = by(s.batches, c.batchId);
  const st = statusOf(a.mark, c);
  const req = s.requests.filter((r) => r.enrolmentId === e.id && r.fromId === id).at(-1);
  const why = st === 'Coming up' ? blocked(s, e.id, c) : undefined;
  const to = req && (req.toSessionId ? by(s.sessions, req.toSessionId).start : s.slots.find((x) => x.id === req.toSlotId)?.start);
  return (
    <Sheet title={near(c.start)} footer={st === 'Coming up' && !why ? <Button label={b.mode === 'group' ? 'Ask for a make-up class' : 'Ask for another time'} onPress={() => router.replace(`/move/${id}`)} /> : undefined}>
      <Row title={st} detail={a.makeup ? 'Make-up class' : undefined} />
      <Row title={`${dayDate(c.start)}, ${clock(c.start)}`} detail={`${c.minutes} minutes`} />
      <Row left={<Portrait id={c.teacherId} width={56} />} title={teacherOf(s, c.teacherId)} detail={b.centerId ? `${placeOf(s, b)} centre` : 'At home'} last />
      {!!why && <><Gap h={14} /><T soft>{why} You can still call the school.</T></>}
      {req?.status === 'pending' && to && <><Section>Change requested</Section><T soft>You asked for {dayDate(to)}, {clock(to)}. The school will confirm it.</T></>}
      {req?.status === 'confirmed' && to && <><Section>Moved</Section><T soft>The make-up class is on {dayDate(to)}, {clock(to)}.</T></>}
      {req?.status === 'declined' && <><Section>The school could not make this change</Section><T soft>{req.reason || 'Try another time, or call the school.'}</T></>}
      {!!c.flow && <><Section>What we did</Section><T soft>{c.flow}</T></>}
      {!!c.homework && <><Section>Homework</Section><T soft>{c.homework}</T></>}
    </Sheet>
  );
}
