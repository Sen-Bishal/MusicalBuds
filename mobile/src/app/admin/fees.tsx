import { useRouter } from 'expo-router';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { date, monthKey, monthName, rupees, shiftMonth } from '../../data/dates';
import { batchOf, by, first, isLate, studentOf, total } from '../../data/store';
import type { Method } from '../../data/types';
import { Chip, Empty, Gap, Pick, Row, T, Tile } from '../../ui/kit';
import { MonthSwitch, Screen, TopLine } from '../../ui/Screen';
import { Rolling } from '../../ui/Rolling';
import { C, face, TRACK } from '../../ui/theme';
import { useSome } from '../../ui/useSome';
import { useLive } from '../../ui/useLive';

const HOW: Record<Method, string> = { online: 'Online', cash: 'Cash', transfer: 'Transfer' };

export default function Ledger() {
  const s = useLive();
  const router = useRouter();
  const months = [...new Set(s.invoices.map((i) => i.month))].sort();
  const [month, setMonth] = useState(months.at(-1) ?? monthKey(Date.now()));
  const [show, setShow] = useState<'all' | 'open'>('all');
  const all = s.invoices.filter((i) => i.month === month);
  const sum = (x: typeof all) => x.reduce((a, i) => a + total(i), 0);
  const paid = all.filter((i) => i.paid);
  const billed = sum(all);
  // Names are looked up once each, not once for every comparison.
  const list = all.filter((i) => show === 'all' || !i.paid).map((i) => ({ i, name: studentOf(s, i.enrolmentId).name })).sort((a, b) => Number(!!a.i.paid) - Number(!!b.i.paid) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)).map((x) => x.i);
  const parts = [
    { id: 'online', label: 'Online', sum: sum(paid.filter((i) => i.paid!.method === 'online')), color: C.teal },
    { id: 'cash', label: 'Cash', sum: sum(paid.filter((i) => i.paid!.method === 'cash')), color: C.amber },
    { id: 'open', label: 'Not paid', sum: billed - sum(paid), color: C.line },
  ].filter((p) => p.sum > 0);
  const { some, more } = useSome(list, month + show);
  return (
    <Screen
      onEnd={more}
      on={month}
      wash={C.purple}
      short={`${monthName(month)}, ${rupees(sum(paid))}`}
      stage={
        <>
          <TopLine />
          <Gap h={8} />
          <MonthSwitch label={monthName(month)} onBack={months.includes(shiftMonth(month, -1)) ? () => setMonth(shiftMonth(month, -1)) : undefined} onNext={months.includes(shiftMonth(month, 1)) ? () => setMonth(shiftMonth(month, 1)) : undefined} />
          <Gap h={14} />
          <Rolling text={rupees(sum(paid))} />
          <T soft>collected of {rupees(billed)}</T>
          <Gap h={20} />
          <View style={{ flexDirection: 'row', gap: 4, height: 52 }}>{parts.map((p) => <View key={p.id} style={{ flex: p.sum, minWidth: 16, borderRadius: 17, overflow: 'hidden', backgroundColor: p.color }}>{p.id !== 'open' && <LinearGradient colors={face(p.color)} locations={[0, 0.7, 1]} style={{ flex: 1 }} />}</View>)}</View>
          <Gap h={14} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 8 }}>
            {parts.map((p) => <View key={p.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Chip color={p.color} h={30} /><View><T v="small" soft>{p.label}</T><T v="small">{rupees(p.sum)}</T></View></View>)}
          </View>
        </>
      }
    >
      <Gap h={26} />
      <Pick options={[{ id: 'all', label: 'Everyone' }, { id: 'open', label: 'Not paid' }]} value={show} onChange={setShow} />
      <Gap h={6} />
      {some.map((i, n) => {
        const e = by(s.enrolments, i.enrolmentId);
        const by_ = i.paid?.by && first(by(s.teachers, i.paid.by)?.name ?? '');
        return <Row key={i.id} left={<Tile color={TRACK[batchOf(s, e).track].color} text={studentOf(s, e.id).name} />} title={studentOf(s, e.id).name} detail={`${TRACK[batchOf(s, e).track].name}\n` + (i.paid ? `${HOW[i.paid.method]}${by_ ? ` to ${by_}` : ''}, ${date(i.paid.on)}` : isLate(i) ? `Late since ${date(i.due)}${i.fine ? ', fine added' : ''}` : `Due ${date(i.due)}`)} value={rupees(total(i))} onPress={() => router.push(`/student/${e.id}`)} last={n === list.length - 1} />;
      })}
      {!list.length && <Empty title="Everyone has paid" detail="Nothing is open for this month." />}
    </Screen>
  );
}
