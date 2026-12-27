import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { clock, dayDate, monthName, near, rupees } from '../../data/dates';
import { by, first, rosterOf, studentOf, total, useSchool } from '../../data/store';
import type { Mark } from '../../data/types';
import { Button, Dot, Field, Gap, Row, Section, T } from '../../ui/kit';
import { Page } from '../../ui/Page';
import { playNote, success } from '../../ui/sound';
import { Press } from '../../ui/Press';
import { classLabel } from '../../ui/teaching';
import { C, FONT } from '../../ui/theme';

export default function LogClass() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const s = useSchool();
  const c = by(s.sessions, id);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [flow, setFlow] = useState('');
  const [homework, setHomework] = useState('');
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [cash, setCash] = useState<string[]>([]);
  if (!c) return <Page grow close title="Class not found"><T soft>Go back and choose the class again.</T></Page>;
  const { t, title, place } = classLabel(s, c);
  const roster = rosterOf(s, id);
  const early = c.start > Date.now();
  if (early || c.logged) {
    return (
      <Page grow close title={near(c.start)}>
        <T soft>{title}, {place}, {clock(c.start)}.</T>
        <Gap h={12} />
        {roster.map((a, i) => <Row key={a.enrolmentId} title={studentOf(s, a.enrolmentId).name} detail={[a.makeup && 'Make-up', a.mark === 'present' ? 'Here' : a.mark === 'absent' ? 'Missed' : ''].filter(Boolean).join(', ') || undefined} last={i === roster.length - 1} />)}
        {!roster.length && <T soft>Nobody is booked for this class.</T>}
        {early ? <><Gap h={16} /><T v="small" soft>You can take attendance once the class starts.</T></> : <><Section>What you did</Section><T soft>{c.flow}</T>{!!c.homework && <><Section>Homework</Section><T soft>{c.homework}</T></>}</>}
      </Page>
    );
  }
  const owed = roster.flatMap((a) => s.invoices.filter((i) => i.enrolmentId === a.enrolmentId && !i.paid));
  const unmarked = roster.filter((a) => !marks[a.enrolmentId]).length;
  const ready = !unmarked && flow.trim().length > 4;
  return (
    <Page grow close title="How was class?" footer={<Button label={unmarked ? 'Mark everyone first' : !flow.trim() ? 'Say what you did in class' : 'Save class'} disabled={!ready} onPress={() => { s.logClass(id, { marks, flow: flow.trim(), homework: homework.trim(), remarks, cash }); success(); router.back(); }} />}>
      <T soft>{title}, {place}. {dayDate(c.start)}, {clock(c.start)}.</T>
      <Gap h={14} />
      {roster.map((a, n) => (
        <View key={a.enrolmentId} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 76, borderBottomWidth: 1, borderBottomColor: C.line }}>
          <View style={{ flex: 1 }}><T v="item">{studentOf(s, a.enrolmentId).name}</T>{a.makeup && <T v="small" soft>Make-up class</T>}</View>
          <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
            {([['present', 'Here'], ['absent', 'Missed']] as const).map(([m, label]) => {
              const on = marks[a.enrolmentId] === m;
              return (
                <Press quiet key={m} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${studentOf(s, a.enrolmentId).name}, ${label}`} onPress={() => { if (m === 'present') playNote(n, by(s.batches, c.batchId).track); setMarks((x) => ({ ...x, [a.enrolmentId]: m })); }} style={{ minHeight: 46, paddingHorizontal: 16, borderRadius: 17, justifyContent: 'center', backgroundColor: on ? (m === 'present' ? t.color : C.ink) : C.wash }}>
                  <T v="small" color={!on ? C.ink : m === 'absent' ? C.paper : C.black} style={{ fontFamily: FONT.medium }}>{label}</T>
                </Press>
              );
            })}
          </View>
        </View>
      ))}
      <Gap h={32} />
      <Field label="What did you do in class?" value={flow} onChangeText={setFlow} multiline hint="Parents can read this." />
      <Field label="Homework (optional)" value={homework} onChangeText={setHomework} hint="Parents can read this too." />
      <Section top={16}>Private remarks</Section>
      <T v="small" soft>Only you and the school see these. They help draft the monthly report.</T>
      <Gap h={16} />
      {roster.map((a) => <Field key={a.enrolmentId} label={first(studentOf(s, a.enrolmentId).name)} value={remarks[a.enrolmentId] ?? ''} onChangeText={(v) => setRemarks((x) => ({ ...x, [a.enrolmentId]: v }))} />)}
      {owed.length > 0 && <>
        <Section top={16}>Did anyone pay in cash?</Section>
        {owed.map((i, n) => {
          const on = cash.includes(i.id);
          return <Row key={i.id} title={first(studentOf(s, i.enrolmentId).name)} detail={`${monthName(i.month)} fee, ${rupees(total(i))}`} right={<Dot on={on} color={t.color} />} onPress={() => setCash(on ? cash.filter((x) => x !== i.id) : [...cash, i.id])} last={n === owed.length - 1} />;
        })}
      </>}
    </Page>
  );
}
