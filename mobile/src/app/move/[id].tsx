import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { clock, dayDate, near, plural } from '../../data/dates';
import { blocked, by, options, RULES } from '../../data/store';
import { teacherOf, useChild } from '../../ui/child';
import { Button, Dot, Empty, Gap, Pick, Row, T } from '../../ui/kit';
import { Portrait } from '../../ui/Portrait';
import { Sheet } from '../../ui/Sheet';
import { Finished } from '../../ui/Finished';
import { success } from '../../ui/sound';

export default function Move() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { s, e, b, t, name } = useChild();
  const [center, setCenter] = useState('all');
  const [teacher, setTeacher] = useState('all');
  const [pick, setPick] = useState<number>();
  const [sent, setSent] = useState(false);
  const c = by(s.sessions, id);
  if (!e || !c) return <Sheet title="Class not found"><T soft>Go back and choose the class again.</T></Sheet>;
  const group = by(s.batches, c.batchId).mode === 'group';
  const why = !sent && blocked(s, e.id, c);
  if (why) return <Sheet title="This class can't be changed"><T soft>{why} You can still call the school.</T></Sheet>;

  const all = options(s, e.id, c);
  const list = all.filter((o) => (center === 'all' || o.centerId === center) && (teacher === 'all' || o.teacherId === teacher));
  const teachers = [...new Set(all.map((o) => o.teacherId))];
  const chosen = list.find((o) => o.start === pick);
  const send = () => {
    if (!chosen) return;
    s.ask({ kind: group ? 'makeup' : 'reschedule', enrolmentId: e.id, fromId: id, ...('sessionId' in chosen ? { toSessionId: chosen.sessionId } : { toSlotId: chosen.slotId }) });
    success();
    setSent(true);
  };
  if (sent) {
    return <Finished tone={b.track} title="Request sent" onDone={() => router.back()}>{`${group ? 'The seat' : 'The time'} is held for you until the school confirms. We will let you know.`}</Finished>;
  }
  return (
    <Sheet title={group ? 'Choose a new class' : 'Choose another time'} footer={<Button label="Send request" disabled={!chosen} onPress={send} />}>
      <T soft>Instead of {name}'s class on {dayDate(c.start)}, {clock(c.start)}.</T>
      <Gap h={20} />
      {group && <Pick color={t.color} options={[{ id: 'all', label: 'All centres' }, ...s.centers.map((x) => ({ id: x.id, label: x.name }))]} value={center} onChange={setCenter} />}
      {teachers.length > 1 && <><Gap h={8} /><Pick color={t.color} options={[{ id: 'all', label: 'All teachers' }, ...teachers.map((x) => ({ id: x, label: teacherOf(s, x) }))]} value={teacher} onChange={setTeacher} /></>}
      <Gap h={6} />
      {list.map((o, i) => <Row key={o.start} title={`${near(o.start)}, ${clock(o.start)}`} left={<Portrait id={o.teacherId} width={40} />} detail={group ? `${by(s.centers, o.centerId).name}, ${teacherOf(s, o.teacherId)}. ${plural(o.seats, 'place')} left` : `With ${teacherOf(s, o.teacherId)}`} right={<Dot on={pick === o.start} color={t.color} />} onPress={() => setPick(o.start)} last={i === list.length - 1} />)}
      {!list.length && <Empty title="No free classes here" detail={all.length ? 'Try the other centre or teacher.' : 'The school has not opened any times yet. Call them to arrange one.'} />}
      <Gap h={12} />
      <T v="small" soft>{group ? `Up to ${RULES.makeups} make-ups a month.` : `Up to ${RULES.reschedules} reschedules a month.`} The school confirms each one.</T>
    </Sheet>
  );
}
