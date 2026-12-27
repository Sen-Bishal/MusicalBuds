import { useState } from 'react';
import { View } from 'react-native';
import { clock, dayDate, monthKey, monthName, plural, shiftMonth } from '../../data/dates';
import { Button, Empty, Field, Gap, T } from '../../ui/kit';
import { Press } from '../../ui/Press';
import { MonthSwitch, Screen, TopLine } from '../../ui/Screen';
import { playNote, success } from '../../ui/sound';
import { classLabel, useTeaching, whoIn } from '../../ui/teaching';
import { C, FONT } from '../../ui/theme';

/** Teachers confirm which classes happened. They see no amounts: pay is worked out on the school's side. */
export default function Month() {
  const { s, mine } = useTeaching();
  const now = monthKey(Date.now());
  const [month, setMonth] = useState(now);
  const [no, setNo] = useState<string>();
  const [why, setWhy] = useState('');
  const list = mine.filter((c) => monthKey(c.start) === month && c.start < Date.now());
  const left = list.filter((c) => !c.confirmed);
  const locked = !!s.closed[month];
  return (
    <Screen
      on={month}
      wash={C.teal}
      short={monthName(month)}
      stage={
        <>
          <TopLine />
          <Gap h={8} />
          <MonthSwitch label={monthName(month)} onBack={month === now ? () => setMonth(shiftMonth(now, -1)) : undefined} onNext={month === now ? undefined : () => setMonth(now)} />
          <T soft style={{ marginTop: 4 }}>{locked ? 'The school has closed this month.' : left.length ? `${plural(left.length, 'class', 'classes')} to confirm.` : list.length ? `All ${list.length} classes confirmed.` : 'No classes so far.'}</T>
        </>
      }
    >
      <Gap h={18} />
      {left.length > 1 && !locked && <><Button label="All of these were taken" onPress={() => { s.confirmClass(left.map((c) => c.id), 'taken'); success(); }} /><Gap h={14} /></>}
      {list.map((c, n) => {
        const x = classLabel(s, c);
        return (
          <View key={c.id} style={{ borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <T v="item">{dayDate(c.start)}, {clock(c.start)}</T>
                <T v="small" soft style={{ marginTop: 2 }}>{x.title}, {whoIn(s, c)}</T>
              </View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {([['taken', 'Taken'], ['not', 'No']] as const).map(([v, label]) => {
                  const on = c.confirmed === v;
                  return (
                    <Press key={v} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: locked }} disabled={locked} onPress={() => { if (v === 'taken') { playNote(n, x.b.track); setNo(undefined); s.confirmClass(c.id, 'taken'); } else { setNo(c.id); setWhy(''); } }} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 16, justifyContent: 'center', backgroundColor: on ? (v === 'taken' ? x.t.color : C.ink) : C.wash }}>
                      <T v="small" color={!on ? C.ink : v === 'not' ? C.paper : C.black} style={{ fontFamily: FONT.medium }}>{label}</T>
                    </Press>
                  );
                })}
              </View>
            </View>
            {c.confirmed === 'not' && no !== c.id && <T v="small" soft style={{ marginTop: 8 }}>Not taken: {c.reason}</T>}
            {no === c.id && <View style={{ marginTop: 14 }}><Field label="Why was it not taken?" value={why} onChangeText={setWhy} autoFocus /><Button small label="Save reason" disabled={why.trim().length < 3} onPress={() => { s.confirmClass(c.id, 'not', why.trim()); setNo(undefined); }} /></View>}
          </View>
        );
      })}
      {!list.length && <Empty title="Nothing to confirm" detail="Classes show up here once they have happened." />}
    </Screen>
  );
}
