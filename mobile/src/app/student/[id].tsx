import { useLocalSearchParams } from 'expo-router';
import { age, clockOf, monthKey, monthName, plural, rupees, weekdayName } from '../../data/dates';
import { batchOf, by, classesOf, placeOf, total, useSchool } from '../../data/store';
import { asKey } from '../../ui/child';
import { Button, Gap, Row, Section, T } from '../../ui/kit';
import { Page } from '../../ui/Page';
import { Keys } from '../../ui/Keys';
import { useColumn } from '../../ui/Screen';
import { TRACK } from '../../ui/theme';

export default function StudentPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useSchool();
  const w = useColumn();
  const e = by(s.enrolments, id);
  const b = batchOf(s, e);
  const st = by(s.students, e.studentId);
  const g = by(s.guardians, st.guardianId);
  const t = TRACK[b.track];
  const month = monthKey(Date.now());
  const list = classesOf(s, id).filter((a) => monthKey(a.session.start) === month);
  const dues = s.invoices.filter((i) => i.enrolmentId === id && !i.paid);
  const notes = s.remarks.filter((r) => r.enrolmentId === id);
  return (
    <Page back title={st.name}>
      <T soft>{age(st.dob)} years old. {t.name}, {b.mode === 'solo' ? 'one to one' : 'group'}.</T>
      {list.length > 0 && <><Gap h={24} /><Keys width={w} height={104} gap={0.16} keys={list.map((a) => asKey(a, b.track, true))} /><T v="small" soft style={{ marginTop: 10 }}>Came to {list.filter((a) => a.mark === 'present').length} of {plural(list.filter((a) => a.mark === 'present' || a.mark === 'absent').length, 'class', 'classes')} in {monthName(month)}.</T></>}
      <Gap h={14} />
      <Row title={`${weekdayName(b.weekday)}, ${clockOf(b.time)}`} detail={`${placeOf(s, b)}, with ${by(s.teachers, b.teacherId).name}`} />
      <Row title={g.name} detail={`+91 ${g.phone}\n${g.email}`} />
      <Row title="Monthly fee" value={rupees(e.fee)} last />
      {dues.length > 0 && <Section>Not paid yet</Section>}
      {dues.map((i, n) => <Row key={i.id} title={monthName(i.month)} detail={i.fine ? `Includes a ${rupees(i.fine)} fine` : undefined} value={rupees(total(i))} right={i.fine ? <Button small kind="quiet" label="Drop fine" onPress={() => s.waive(i.id)} /> : undefined} last={n === dues.length - 1} />)}
      {notes.length > 0 && <><Section>Teacher's private remarks</Section>{notes.map((r) => <T key={r.sessionId} soft style={{ marginBottom: 8 }}>{r.text}</T>)}</>}
    </Page>
  );
}
