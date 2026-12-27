import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { age, clockOf, plural, weekdayName } from '../../data/dates';
import { by, placeOf, useSchool } from '../../data/store';
import { Button, Dot, Field, Gap, Pick, Row, Section, T } from '../../ui/kit';
import { Page } from '../../ui/Page';
import { success } from '../../ui/sound';
import { inText, TRACK } from '../../ui/theme';

const TIMES = ['10:00', '11:00', '16:00', '17:00', '18:00', '19:00'];

export default function Admit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const s = useSchool();
  const r = by(s.registrations, id);
  const t = TRACK[r.track];
  const groups = s.batches.filter((b) => b.mode === 'group' && b.track === r.track);
  const teachers = s.teachers.filter((x) => x.tracks.includes(r.track));
  const [batchId, setBatch] = useState(r.batchId);
  const feeOf = (b?: string) => s.enrolments.find((e) => e.batchId === b)?.fee;
  const [fee, setFee] = useState(r.mode === 'group' ? String(feeOf(r.batchId) ?? '') : '');
  const [teacherId, setTeacher] = useState(teachers[0]?.id);
  const [day, setDay] = useState('1');
  const [time, setTime] = useState('18:00');
  const [sure, setSure] = useState(false);
  const n = Number(fee);
  const ok = n > 0 && (r.mode === 'group' ? !!batchId : !!teacherId);
  const admit = () => { s.admit(id, { fee: n, ...(r.mode === 'group' ? { batchId } : { solo: { teacherId: teacherId!, weekday: Number(day), time } }) }); success(); router.back(); };
  const decline = () => { if (!sure) { setSure(true); return; } s.turnAway(id); router.back(); };
  return (
    <Page back title={r.name} footer={<><Button label={ok ? 'Approve' : 'Set the monthly fee to approve'} disabled={!ok} onPress={admit} /><Button kind="quiet" label={sure ? 'Tap again to turn down' : 'Turn down'} onPress={decline} /></>}>
      <T soft>{age(r.dob)} years old, {inText(r.track)}, {r.mode === 'solo' ? 'one to one at home' : 'group'}.</T>
      <Gap h={10} />
      <Row title={r.guardian} detail={`+91 ${r.phone}\n${r.email}`} />
      {!!r.address && <Row title={r.address} detail="Address" />}
      {!!r.reference && <Row title={r.reference} detail="Heard about us from" />}
      {!!r.preferred && <Row title={r.preferred} detail="Times that suit them" />}
      <Section>{r.mode === 'group' ? 'Class' : 'Teacher and time'}</Section>
      {r.mode === 'group' ? groups.map((b, i) => {
        const left = b.capacity - s.enrolments.filter((e) => e.batchId === b.id).length;
        return <Row key={b.id} title={`${weekdayName(b.weekday)}, ${clockOf(b.time)}`} detail={`${placeOf(s, b)}, ${by(s.teachers, b.teacherId).name}. ${left > 0 ? plural(left, 'place') + ' left' : 'Full'}`} right={<Dot on={batchId === b.id} color={t.color} />} onPress={left > 0 ? () => { setBatch(b.id); setFee(String(feeOf(b.id) ?? '')); } : undefined} last={i === groups.length - 1} />;
      }) : <>
        <Gap h={10} />
        <Pick color={t.color} options={teachers.map((x) => ({ id: x.id, label: x.name }))} value={teacherId} onChange={setTeacher} />
        <Gap h={14} />
        <Pick color={t.color} options={[1, 2, 3, 4, 5, 6, 0].map((d) => ({ id: String(d), label: weekdayName(d).slice(0, 3) }))} value={day} onChange={setDay} />
        <Gap h={14} />
        <Pick color={t.color} options={TIMES.map((x) => ({ id: x, label: clockOf(x) }))} value={time} onChange={setTime} />
      </>}
      <Gap h={28} />
      <Field label="Monthly fee in rupees" value={fee} onChangeText={(v) => setFee(v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" hint="The first month is charged only for the classes left in it." />
    </Page>
  );
}
