import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { monthName, rupees } from '../../data/dates';
import { batchOf, by, studentOf, total, useSchool } from '../../data/store';
import { Button, Gap, Row, T } from '../../ui/kit';
import { Rolling } from '../../ui/Rolling';
import { Sheet } from '../../ui/Sheet';
import { Finished } from '../../ui/Finished';
import { success } from '../../ui/sound';
import { inText } from '../../ui/theme';

export default function Pay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const s = useSchool();
  const [done, setDone] = useState(false);
  const i = by(s.invoices, id);
  const track = batchOf(s, by(s.enrolments, i.enrolmentId)).track;
  if (done || i.paid) {
    return <Finished tone={track} title="Paid" onDone={() => router.back()}>{`Thank you. ${rupees(total(i))} for ${monthName(i.month)}. You will find the receipt in Fees.`}</Finished>;
  }
  return (
    <Sheet title={`${monthName(i.month)} fee`} footer={<><Button label={`Pay ${rupees(total(i))}`} onPress={() => { s.pay(id, 'online'); success(); setDone(true); }} /><T v="small" soft center>Preview only. No money moves.</T></>}>
      <Rolling text={rupees(total(i))} size={62} />
      <Gap h={12} />
      <Row title={`${studentOf(s, i.enrolmentId).name}, ${inText(track)}`} value={rupees(i.amount)} last={!i.fine} />
      {i.fine > 0 && <Row title="Late fine" value={rupees(i.fine)} last />}
      <Gap h={16} />
      <T soft>In the finished app, UPI, cards and net banking open here, and the money goes straight to the school.</T>
    </Sheet>
  );
}
