import { useRouter } from 'expo-router';
import { date, monthName, nearIn, rupees } from '../../data/dates';
import { isLate, total } from '../../data/store';
import { useChild } from '../../ui/child';
import { Button, Gap, Row, Section, T, Tile } from '../../ui/kit';
import { Names, Screen, TopLine } from '../../ui/Screen';
import { Rolling } from '../../ui/Rolling';

const HOW = { online: 'Paid online', cash: 'Paid in cash', transfer: 'Paid by transfer' };

export default function Fees() {
  const { s, names, e, t, name } = useChild();
  const router = useRouter();
  if (!e) return <Screen stage={<TopLine />} />;
  const mine = s.invoices.filter((i) => i.enrolmentId === e.id).sort((a, b) => b.due - a.due);
  const due = mine.filter((i) => !i.paid).sort((a, b) => a.due - b.due)[0];
  const paid = mine.filter((i) => i.paid);
  const late = due && isLate(due);
  return (
    <Screen
      on={e.id}
      wash={t.color}
      short={due ? `${rupees(total(due))} due` : 'All paid'}
      stage={
        <>
          <TopLine><Names items={names} value={e.id} onChange={s.setChild} /></TopLine>
          <Gap h={22} />
          {due ? (
            <>
              <T v="item">{monthName(due.month)} fee</T>
              <Rolling key={due.id} text={rupees(total(due))} size={66} />
              <T soft style={{ marginTop: 6 }}>{late ? `Was due ${date(due.due)}.${due.fine ? ` Includes a ${rupees(due.fine)} late fine.` : ''}` : `Due ${nearIn(due.due)}. A ₹200 fine is added after that.`}</T>
              <Gap h={24} />
              <Button label={`Pay ${rupees(total(due))}`} onPress={() => router.push(`/pay/${due.id}`)} />
              <Gap h={12} />
              <T v="small" soft>Paying in cash? Give it to the teacher, and it will show here.</T>
            </>
          ) : (
            <>
              <T v="display">All paid</T>
              <T soft style={{ marginTop: 8 }}>Nothing is due for {name}. The next fee will show here.</T>
            </>
          )}
        </>
      }
    >
      <Section top={44}>Paid</Section>
      {paid.map((i, n) => <Row key={i.id} left={<Tile color={t.color} quiet icon="check" />} title={monthName(i.month)} detail={`${HOW[i.paid!.method]}, ${date(i.paid!.on)}`} value={rupees(total(i))} last={n === paid.length - 1} />)}
      {!paid.length && <T soft>Receipts will be kept here.</T>}
    </Screen>
  );
}
