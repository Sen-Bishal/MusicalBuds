import { useRouter } from 'expo-router';
import { useState } from 'react';
import { clockOf, weekdayName } from '../../data/dates';
import { batchOf, by, placeOf } from '../../data/store';
import { Empty, Field, Gap, Pick, Row, T, Tile } from '../../ui/kit';
import { Portrait } from '../../ui/Portrait';
import { Screen, TopLine } from '../../ui/Screen';
import { C, TRACK } from '../../ui/theme';
import { useSome } from '../../ui/useSome';
import { useLive } from '../../ui/useLive';

export default function School() {
  const s = useLive();
  const router = useRouter();
  const [view, setView] = useState<'students' | 'classes' | 'teachers'>('students');
  const [q, setQ] = useState('');
  const kids = s.enrolments.map((e) => ({ e, b: batchOf(s, e), st: by(s.students, e.studentId) })).map((x) => ({ ...x, g: by(s.guardians, x.st.guardianId) })).filter((x) => `${x.st.name} ${x.g.name}`.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.st.name.localeCompare(b.st.name));
  const groups = [...s.batches].sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7) || a.time.localeCompare(b.time));
  const { some, more } = useSome(kids, view + q);
  return (
    <Screen onEnd={view === 'students' ? more : undefined} wash={C.purple} short="School" stage={<><TopLine /><Gap h={8} /><T v="title">School</T><Gap h={16} /><Pick options={[{ id: 'students', label: 'Students' }, { id: 'classes', label: 'Classes' }, { id: 'teachers', label: 'Teachers' }]} value={view} onChange={setView} /><Gap h={14} /></>}>
      {view === 'students' && <>
        <Field label="Find a student or parent" value={q} onChangeText={setQ} autoCorrect={false} />
        {some.map((x, i) => <Row key={x.e.id} left={<Tile color={TRACK[x.b.track].color} text={x.st.name} />} title={x.st.name} detail={`${TRACK[x.b.track].name}, ${x.b.mode === 'solo' ? 'one to one' : 'group'}\nParent: ${x.g.name}`} onPress={() => router.push(`/student/${x.e.id}`)} last={i === kids.length - 1} />)}
        {!kids.length && <Empty title="Nobody by that name" detail="Try the first few letters, or the parent's name." />}
      </>}
      {view === 'classes' && groups.map((b, i) => {
        const n = s.enrolments.filter((e) => e.batchId === b.id).length;
        return <Row key={b.id} left={<Tile color={TRACK[b.track].color} mark={weekdayName(b.weekday).slice(0, 3)} />} title={`${weekdayName(b.weekday)}, ${clockOf(b.time)}`} detail={`${TRACK[b.track].name}, ${b.mode === 'solo' ? 'one to one' : placeOf(s, b)}\n${by(s.teachers, b.teacherId).name}`} value={b.mode === 'solo' ? undefined : `${n} of ${b.capacity}`} last={i === groups.length - 1} />;
      })}
      {view === 'teachers' && s.teachers.map((t, i) => <Row key={t.id} left={<Portrait id={t.id} />} title={t.name} detail={t.tracks.map((x) => TRACK[x].name).join(', ')} onPress={() => router.push(`/pay-teacher/${t.id}`)} last={i === s.teachers.length - 1} />)}
    </Screen>
  );
}
