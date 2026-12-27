import { useRouter } from 'expo-router';
import { useState } from 'react';
import { monthKey, monthName, plural, rupees, shiftMonth } from '../../data/dates';
import { canClose, payFor } from '../../data/store';
import { Button, Gap, Row, T } from '../../ui/kit';
import { Keys } from '../../ui/Keys';
import { Portrait } from '../../ui/Portrait';
import { Rolling } from '../../ui/Rolling';
import { MonthSwitch, Screen, TopLine, useColumn } from '../../ui/Screen';
import { success } from '../../ui/sound';
import { C, TRACK } from '../../ui/theme';
import { useLive } from '../../ui/useLive';


export default function Pay() {
  const s = useLive();
  const router = useRouter();
  const w = useColumn();
  const now = monthKey(Date.now());
  const [month, setMonth] = useState(now);
  const rows = s.teachers.map((t) => ({ t, p: payFor(s, t.id, month) }));
  const share = rows.reduce((a, r) => a + r.p.share, 0);
  const top = Math.max(1, ...rows.map((r) => r.p.share));
  const open = rows.reduce((a, r) => a + r.p.open, 0);
  const locked = !!s.closed[month];
  return (
    <Screen
      on={month}
      wash={C.purple}
      short={`${monthName(month)}, ${rupees(share)}`}
      stage={
        <>
          <TopLine />
          <Gap h={8} />
          <MonthSwitch label={monthName(month)} onBack={month === now ? () => setMonth(shiftMonth(now, -1)) : undefined} onNext={month === now ? undefined : () => setMonth(now)} />
          <Gap h={14} />
          <Rolling text={rupees(share)} />
          <T soft>{month === now && !locked ? 'earned by teachers so far' : 'earned by teachers'}</T>
          <Gap h={30} />
        </>
      }
      base={<Keys width={w} height={150} gap={0.16} keys={rows.map((r) => ({ id: r.t.id, size: Math.max(0.36, r.p.share / top), color: TRACK[r.t.tracks[0]].color, track: r.t.tracks[0], label: rows.length < 6 ? r.t.name.split(' ')[0] : undefined, hint: `${r.t.name}, ${rupees(r.p.share)}` }))} onPress={(k) => router.push(`/pay-teacher/${k.id}?month=${month}`)} />}
    >
      {rows.map((r, i) => <Row key={r.t.id} left={<Portrait id={r.t.id} />} title={r.t.name} detail={`${plural(r.p.group + r.p.solo, 'hour')}${r.p.cash ? `, holds ${rupees(r.p.cash)} in cash` : ''}`} value={rupees(r.p.net)} onPress={() => router.push(`/pay-teacher/${r.t.id}?month=${month}`)} last={i === rows.length - 1} />)}
      <T v="small" soft style={{ marginTop: 4 }}>The amount on the right is what is left to pay after any cash they already hold. A minus means they owe the school.</T>
      <Gap h={26} />
      <Button label={locked ? `${monthName(month)} is closed` : `Close ${monthName(month)}`} disabled={!canClose(s, month)} onPress={() => { s.close(month); success(); }} />
      <Gap h={10} />
      <T v="small" soft center>{locked ? 'These amounts no longer change.' : open ? `Teachers still have ${plural(open, 'class', 'classes')} to confirm.` : month === now ? 'You can close it when the month is over.' : 'After this, the amounts no longer change.'}</T>
    </Screen>
  );
}
