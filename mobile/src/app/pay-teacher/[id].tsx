import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { clock, dayDate, monthKey, monthName, plural, rupees } from '../../data/dates';
import { by, payFor, RULES, useSchool } from '../../data/store';
import { Button, Field, Gap, Row, Section, T } from '../../ui/kit';
import { Portrait } from '../../ui/Portrait';
import { Page } from '../../ui/Page';
import { success } from '../../ui/sound';

export default function TeacherPay() {
  const { id, month = monthKey(Date.now()) } = useLocalSearchParams<{ id: string; month?: string }>();
  const s = useSchool();
  const t = by(s.teachers, id);
  const p = payFor(s, id, month);
  const [edit, setEdit] = useState(false);
  const [rate, setRate] = useState(String(t.soloRate));
  if (s.me?.role !== 'admin') return <Page back title="Only the admin can open this"><T soft>Teacher pay is private.</T></Page>;
  const photo = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: 'image/*' });
    if (!r.canceled) s.setPhoto(id, r.assets[0].uri);
  };
  const ok = Number(rate) >= 100 && Number(rate) !== t.soloRate;
  const locked = !!s.closed[month];
  return (
    <Page grow back title={t.name}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Portrait id={id} width={64} />
        <View style={{ flex: 1, alignItems: 'flex-start', gap: 10 }}>
          <T soft>{monthName(month)}. Only you can see this page.</T>
          <Button small kind="quiet" label={t.photo ? 'Change photo' : 'Add a photo'} onPress={photo} />
        </View>
      </View>
      <Gap h={10} />
      <Row title="Group classes" detail={`${plural(p.group, 'hour')} at ${rupees(RULES.groupRate)} an hour`} value={rupees(p.group * RULES.groupRate)} />
      <Row title="One to one" detail={`${plural(p.solo, 'hour')} at ${rupees(p.rate)} an hour`} value={rupees(p.solo * p.rate)} />
      {p.cash > 0 && <Row title="Cash already with them" detail="Fees parents paid in class" value={rupees(-p.cash)} />}
      <Row title={p.net < 0 ? 'They owe the school' : 'Left to pay'} value={rupees(Math.abs(p.net))} last />
      <Gap h={12} />
      {!locked && (edit ? (
        <><Field label="One-to-one rate, rupees an hour" value={rate} onChangeText={(v) => setRate(v.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" autoFocus hint={`Between ₹100 and ₹9,999. It changes ${monthName(month)} too, because that month is still open.`} /><Button label={ok ? `Change ${rupees(t.soloRate)} to ${rupees(Number(rate))} an hour` : 'Save rate'} disabled={!ok} onPress={() => { s.setRate(id, Number(rate)); success(); setEdit(false); }} /></>
      ) : <Button small kind="quiet" label="Change one-to-one rate" onPress={() => setEdit(true)} />)}
      <Section>Classes</Section>
      {p.lines.map((l, i) => <Row key={l.c.id} title={`${dayDate(l.c.start)}, ${clock(l.c.start)}`} detail={`${l.mode === 'group' ? 'Group' : 'One to one'}, ${l.c.confirmed === 'taken' ? 'confirmed' : l.c.confirmed === 'not' ? `not taken: ${l.c.reason}` : 'not confirmed yet'}`} value={rupees(l.amount)} last={i === p.lines.length - 1} />)}
      {!p.lines.length && <T soft>No classes this month.</T>}
    </Page>
  );
}
