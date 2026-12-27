import { useRouter } from 'expo-router';
import { by, useSchool } from '../data/store';
import { Button, Gap, Pick, Row, Section, T } from '../ui/kit';
import { Page } from '../ui/Page';
import { useHome } from '../ui/useHome';

export default function Me() {
  const s = useSchool();
  const router = useRouter();
  const home = useHome();
  const me = s.me;
  if (!me) return <Page back title="Signed out"><Button label="Sign in" onPress={() => router.replace('/sign-in')} /></Page>;
  const who = me.role === 'parent' ? by(s.guardians, me.id) : me.role === 'teacher' ? by(s.teachers, me.id) : { name: 'School admin', phone: '9000000003' };
  const out = (f: () => void) => { home(); f(); };
  return (
    <Page back title={who.name} footer={<Button kind="quiet" label="Sign out" onPress={() => out(s.signOut)} />}>
      <Row title={`+91 ${who.phone.slice(0, 5)} ${who.phone.slice(5)}`} detail="You sign in with this number" />
      {'email' in who && <Row title={who.email} detail="Receipts go here" />}
      {me.role === 'parent' && <Row title="Join another class" detail="For a new child or instrument" onPress={() => router.push('/join')} />}
      <Section>Look</Section>
      <T soft style={{ marginBottom: 14 }}>{s.look === 'auto' ? 'Turns to evening from 7 pm to 6 am.' : `Always ${s.look}.`}</T>
      <Pick options={[{ id: 'auto', label: 'By the clock' }, { id: 'day', label: 'Day' }, { id: 'evening', label: 'Evening' }]} value={s.look} onChange={s.setLook} />
      <Section>About this preview</Section>
      <T soft>Names, classes and amounts are samples, and nothing is sent to anyone.</T>
      {me.role === 'parent' && (
        <>
          <T style={{ marginTop: 20, marginBottom: 14 }}>Show Home as it is</T>
          <Pick options={[{ id: 'now', label: 'Today' }, { id: 'before', label: 'Before class' }, { id: 'after', label: 'After class' }, { id: 'quiet', label: 'On a quiet day' }]} value={s.peek ?? 'now'} onChange={(v) => s.setPeek(v === 'now' ? undefined : v)} />
          <Gap h={12} />
        </>
      )}
      <Row title="Start the preview again" detail="Clears what you changed in the sample data" onPress={() => out(s.startOver)} last />
      <Section>Sound</Section>
      <T v="small" soft>Piano and guitar notes come from the tonejs-instruments library, edited, used under CC BY 3.0. The voices are from GeneralUser GS by S. Christian Collins.</T>
    </Page>
  );
}
