import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { clock, dayDate, monthKey, monthName, plural, shiftMonth } from '../../data/dates';
import { by, placeOf, RULES } from '../../data/store';
import { asKey, inMonth, statusOf, useChild } from '../../ui/child';
import { Empty, Gap, Row, T } from '../../ui/kit';
import { Keys } from '../../ui/Keys';
import { MonthSwitch, Names, Screen, TopLine, useColumn } from '../../ui/Screen';
import { C } from '../../ui/theme';

export default function Classes() {
  const { s, names, e, b, t, classes } = useChild();
  const router = useRouter();
  const w = useColumn();
  const [month, setMonth] = useState(monthKey(Date.now()));
  if (!e) return <Screen stage={<TopLine />} />;
  const list = inMonth(classes, month);
  const has = (m: string) => inMonth(classes, m).length > 0;
  const group = b.mode === 'group';
  const used = s.requests.filter((r) => r.enrolmentId === e.id && r.status !== 'declined' && monthKey(by(s.sessions, r.fromId).start) === month).length;
  const left = (group ? RULES.makeups : RULES.reschedules) - used;
  const came = list.filter((a) => a.mark === 'present').length;
  const over = list.filter((a) => a.mark === 'present' || a.mark === 'absent').length;
  return (
    <Screen
      on={e.id + month}
      wash={t.color}
      short={monthName(month)}
      stage={
        <>
          <TopLine><Names items={names} value={e.id} onChange={s.setChild} /></TopLine>
          <Gap h={14} />
          <MonthSwitch label={monthName(month)} onBack={has(shiftMonth(month, -1)) ? () => setMonth(shiftMonth(month, -1)) : undefined} onNext={has(shiftMonth(month, 1)) ? () => setMonth(shiftMonth(month, 1)) : undefined} />
          <T soft style={{ marginTop: 4 }}>{over ? `Came to ${came} of ${plural(over, 'class', 'classes')}.` : `${plural(list.length, 'class', 'classes')} coming up.`}</T>
          <Gap h={26} />
        </>
      }
      base={list.length > 0 && <Keys width={w} height={140} gap={0.16} keys={list.map((a) => asKey(a, b.track, true))} onPress={(k) => router.push(`/class/${k.id}`)} />}
    >
      <View style={{ borderTopWidth: list.length ? 2 : 0, borderTopColor: C.line }}>
        {list.map((a) => {
          const st = statusOf(a.mark, a.session);
          return <Row key={a.session.id} title={`${dayDate(a.session.start)}, ${clock(a.session.start)}`} detail={`${st}${a.makeup ? '. Make-up class' : ''}, ${placeOf(s, by(s.batches, a.session.batchId))}`} onPress={() => router.push(`/class/${a.session.id}`)} />;
        })}
        {!list.length && <Empty title="No classes this month" detail="Use the arrows above to look at another month." />}
      </View>
      <Gap h={18} />
      {list.some((a) => a.session.start > Date.now()) && <T v="small" soft>{group ? `${plural(left, 'make-up class', 'make-up classes')} left for ${monthName(month)}.` : `${plural(left, 'reschedule')} left for ${monthName(month)}.`} Ask at least 1 hour before class.</T>}
    </Screen>
  );
}
