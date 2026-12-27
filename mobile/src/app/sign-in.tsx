import { useState } from 'react';
import { useSchool } from '../data/store';
import { Button, Chip, Field, Gap, Row, Section, T } from '../ui/kit';
import { Page } from '../ui/Page';
import { success } from '../ui/sound';
import { C } from '../ui/theme';
import { useHome } from '../ui/useHome';

const DEMO = [
  { phone: '9000000001', title: 'A parent', detail: 'Two children, guitar and keyboard', color: C.amber },
  { phone: '9000000002', title: 'A teacher', detail: 'Guitar and keyboard, group and solo', color: C.teal },
  { phone: '9000000003', title: 'The admin', detail: 'Requests, families, fees and pay', color: C.purple },
];

export default function SignIn() {
  const home = useHome();
  const signIn = useSchool((s) => s.signIn);
  const waiting = useSchool((s) => s.registrations);
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const enter = (p: string) => {
    const me = signIn(p);
    if (me) { success(); home(`/${me.role}`); return; }
    setSent(false);
    setCode('');
    setError(waiting.some((r) => r.phone === p && r.status === 'waiting') ? 'The school is still checking your form. You can sign in once it is approved.' : 'The school does not have this number. Check it, or join the school first.');
  };

  if (sent) {
    return (
      <Page title="Enter the code" back footer={<><Button label="Sign in" disabled={code.length !== 6} onPress={() => enter(phone)} /><Button kind="quiet" label="Use a different number" onPress={() => { setSent(false); setCode(''); }} /></>}>
        <T soft>For +91 {phone.slice(0, 5)} {phone.slice(5)}</T>
        <Gap h={28} />
        <Field label="6-digit code" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, ''))} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={6} autoFocus style={{ fontSize: 26, letterSpacing: 8 }} hint="This preview sends no messages. Any six digits will work." />
      </Page>
    );
  }
  return (
    <Page title="Sign in" back footer={<Button label="Continue" disabled={phone.length !== 10} onPress={() => { setError(''); setSent(true); }} />}>
      <Field label="Phone number" value={phone} onChangeText={(t) => { setError(''); setPhone(t.replace(/\D/g, '').slice(-10)); }} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" placeholder="98765 43210" error={error} hint="The number you gave the school." />
      <Section top={20}>Look around first</Section>
      <T v="small" soft>Everyone and everything inside is sample data.</T>
      <Gap h={6} />
      {DEMO.map((d, i) => <Row key={d.phone} left={<Chip color={d.color} />} title={d.title} detail={d.detail} onPress={() => enter(d.phone)} last={i === 2} />)}
    </Page>
  );
}
