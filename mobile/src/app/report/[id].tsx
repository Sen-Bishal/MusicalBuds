import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { monthKey, monthName, plural } from '../../data/dates';
import { batchOf, by, classesOf, first, studentOf, useSchool } from '../../data/store';
import { asKey } from '../../ui/child';
import { Button, Field, Gap, T } from '../../ui/kit';
import { Page } from '../../ui/Page';
import { Keys } from '../../ui/Keys';
import { Portrait } from '../../ui/Portrait';
import { useColumn } from '../../ui/Screen';
import { success } from '../../ui/sound';
import { useRouter } from 'expo-router';

/** Parents read it. The teacher edits the same page before it goes out. */
export default function ReportPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useSchool();
  const router = useRouter();
  const w = useColumn();
  const r = by(s.reports, id);
  const [body, setBody] = useState(r.body);
  const e = by(s.enrolments, r.enrolmentId);
  const b = batchOf(s, e);
  const name = first(studentOf(s, e.id).name);
  const list = classesOf(s, e.id).filter((a) => monthKey(a.session.start) === r.month);
  const came = list.filter((a) => a.mark === 'present').length;
  const editing = s.me?.role === 'teacher' && !r.approved;
  return (
    <Page back title={`${name} in ${monthName(r.month)}`} footer={editing ? <Button label="Approve and share with the parent" disabled={body.trim().length < 20} onPress={() => { s.saveReport(id, body.trim()); success(); router.back(); }} /> : undefined}>
      {editing ? (
        <>
          <T soft>Drafted from your private remarks. Change anything that isn't right. The parent sees only this text.</T>
          <Gap h={24} />
          <Field label="Report" value={body} onChangeText={setBody} multiline style={{ minHeight: 340, fontFamily: 'Lexend_300Light', fontSize: 16, lineHeight: 25 }} />
        </>
      ) : (
        <>
          <Keys width={w} height={104} gap={0.16} keys={list.map((a) => asKey(a, b.track, true))} />
          <T v="small" soft style={{ marginTop: 12 }}>Came to {came} of {plural(list.filter((a) => a.mark === 'present' || a.mark === 'absent').length, 'class', 'classes')}.</T>
          <Gap h={28} />
          {r.body.split('\n\n').map((p) => <T key={p} style={{ fontSize: 18, lineHeight: 30, marginBottom: 18 }}>{p}</T>)}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 }}><Portrait id={b.teacherId} width={46} /><T v="item">{by(s.teachers, b.teacherId).name}</T></View>
        </>
      )}
    </Page>
  );
}
