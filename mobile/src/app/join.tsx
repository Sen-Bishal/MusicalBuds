import { useRouter } from 'expo-router';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';
import { clockOf, plural, weekdayName } from '../data/dates';
import { by, placeOf, useSchool } from '../data/store';
import type { Mode, Track } from '../data/types';
import { Button, Dot, Empty, Field, Gap, Icon, Pick, Row, T } from '../ui/kit';
import { Page } from '../ui/Page';
import { Press } from '../ui/Press';
import { Finished } from '../ui/Finished';
import { Steps } from '../ui/Keys';
import { Portrait } from '../ui/Portrait';
import { MOVE } from '../ui/motion';
import { playNote, success, useNotes } from '../ui/sound';
import { C, face, GUTTER, SHADOW, TRACK, TRACKS } from '../ui/theme';
import { useHome } from '../ui/useHome';

/** Piano keys lying on their side, coming in from the right edge of the phone. */
function Lane({ track, on, i, onPress }: { track: Track; on: boolean; i: number; onPress: () => void }) {
  const still = useReducedMotion();
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: still ? (on ? 0 : 56) : withSpring(on ? 0 : 56, MOVE) }] }));
  return (
    <Press quiet depth={0.02} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={TRACK[track].name} onPressIn={() => playNote(i, track)} onPress={onPress} style={{ marginRight: -GUTTER, marginVertical: -6, paddingVertical: 6 }}>
      <Animated.View style={[{ height: 84, marginRight: -40, borderRadius: 30, ...SHADOW.small, backgroundColor: TRACK[track].color, flexDirection: 'row', alignItems: 'center', paddingLeft: 24, paddingRight: 40 + GUTTER, justifyContent: 'space-between' }, style]}>
        <LinearGradient colors={face(TRACK[track].color)} locations={[0, 0.6, 1]} style={[StyleSheet.absoluteFill, { borderRadius: 30 }]} />
        <T v="heading" color={C.black}>{TRACK[track].name}</T>
        {on && <Icon name="check" size={28} color={C.black} />}
      </Animated.View>
    </Press>
  );
}

const toDob = (t: string) => {
  const d = t.replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/');
};
const isoDob = (t: string) => {
  const [d, m, y] = t.split('/').map(Number);
  const x = new Date(y, m - 1, d);
  const real = x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d;
  const age = new Date().getFullYear() - y;
  return real && age >= 3 && age < 100 && x.getTime() < Date.now() ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : undefined;
};
const TITLES = ['Who is learning?', 'Who should we contact?', 'Where do you live?', 'What would you like to learn?', 'How would you like to learn?', '', 'Check your details'];

export default function Join() {
  const s = useSchool();
  const router = useRouter();
  const home = useHome();
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [f, setF] = useState({ name: '', dob: '', guardian: '', phone: '', email: '', address: '', reference: '', preferred: '' });
  const [track, setTrack] = useState<Track>();
  const [mode, setMode] = useState<Mode>();
  const [center, setCenter] = useState('all');
  const [batchId, setBatch] = useState<string>();
  const [agreed, setAgreed] = useState(false);
  const [sent, setSent] = useState(false);
  const put = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const need = (k: keyof typeof f, msg: string, ok = f[k].trim().length > 1) => (tried && !ok ? msg : undefined);
  const phoneOk = f.phone.length === 10;
  const mailOk = /^\S+@\S+\.\S+$/.test(f.email.trim());
  const valid = [
    f.name.trim().length > 1 && !!isoDob(f.dob),
    f.guardian.trim().length > 1 && phoneOk && mailOk,
    f.address.trim().length > 5,
    !!track,
    !!mode,
    mode === 'solo' ? f.preferred.trim().length > 2 : !!batchId,
    agreed,
  ][step];
  useNotes(step === 3 ? TRACKS.map((kind, i) => ({ kind, i: i + 1 })) : []);
  const groups = s.batches.filter((b) => b.mode === 'group' && b.track === track && (center === 'all' || b.centerId === center));
  const b = batchId ? by(s.batches, batchId) : undefined;

  const next = () => {
    if (!valid) { setTried(true); return; }
    setTried(false);
    if (step < 6) { setStep(step + 1); return; }
    s.register({ name: f.name.trim(), dob: isoDob(f.dob)!, guardian: f.guardian.trim(), phone: f.phone, email: f.email.trim(), reference: f.reference.trim(), address: f.address.trim(), track: track!, mode: mode!, batchId: mode === 'group' ? batchId : undefined, preferred: mode === 'solo' ? f.preferred.trim() : undefined });
    success();
    setSent(true);
  };

  if (sent) {
    return <Finished tone={track!} title="Form sent" onDone={() => home()}>{`The school will check ${f.name.trim().split(' ')[0]}'s place. Once it is approved, sign in with the phone number you gave.`}</Finished>;
  }

  return (
    <Page
      title={step === 5 ? (mode === 'solo' ? 'When would suit you?' : 'Choose a class') : TITLES[step]}
      footer={<Button label={step === 6 ? 'Send to the school' : 'Continue'} disabled={step >= 3 && !valid} onPress={next} />}
      on={String(step)}
      onBack={() => { setTried(false); if (step) setStep(step - 1); else if (router.canGoBack()) router.back(); else router.replace('/'); }}
      top={<Steps total={7} done={step + 1} color={track ? TRACK[track].color : C.ink} height={22} width={134} />}
    >
      {step === 0 && <>
        <Field label="Student's full name" value={f.name} onChangeText={put('name')} autoCapitalize="words" autoComplete="off" error={need('name', "Enter the student's name.")} />
        <Field label="Date of birth" value={f.dob} onChangeText={(t) => put('dob')(toDob(t))} keyboardType="number-pad" placeholder="DD/MM/YYYY" error={need('dob', 'Enter a real date, day first. Students start at 3.', !!isoDob(f.dob))} />
      </>}
      {step === 1 && <>
        <Field label="Guardian's name" value={f.guardian} onChangeText={put('guardian')} autoCapitalize="words" autoComplete="name" error={need('guardian', "Enter the guardian's name.")} />
        <Field label="Phone number" value={f.phone} onChangeText={(t) => put('phone')(t.replace(/\D/g, '').slice(-10))} keyboardType="phone-pad" autoComplete="tel" hint="You will sign in with this number." error={need('phone', 'Enter a 10-digit mobile number.', phoneOk)} />
        <Field label="Email" value={f.email} onChangeText={put('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" hint="For receipts, and as a backup way to sign in." error={need('email', 'Enter an email such as name@example.com.', mailOk)} />
      </>}
      {step === 2 && <>
        <Field label="Address" value={f.address} onChangeText={put('address')} multiline autoComplete="street-address" error={need('address', 'Enter your address.', f.address.trim().length > 5)} />
        <Field label="Who told you about us? (optional)" value={f.reference} onChangeText={put('reference')} placeholder="A friend, a teacher, Instagram" />
      </>}
      {step === 3 && <View style={{ gap: 12 }} accessibilityRole="radiogroup">{TRACKS.map((t, i) => <Lane key={t} i={i + 1} track={t} on={track === t} onPress={() => { setTrack(t); setBatch(undefined); }} />)}</View>}
      {step === 4 && ([['group', 'In a small group', 'Once a week at a centre, with others at the same level.'], ['solo', 'One to one', 'Once a week at your home, with your own teacher.']] as const).map(([m, title, detail]) => (
        <Press quiet key={m} accessibilityRole="radio" accessibilityState={{ checked: mode === m }} onPress={() => { playNote(m === 'solo' ? 4 : 1, track!); setMode(m); }} style={{ borderRadius: 30, padding: 24, marginBottom: 12, backgroundColor: mode === m ? TRACK[track!].color : C.fill }}>
          {mode === m && <LinearGradient colors={face(TRACK[track!].color)} locations={[0, 0.6, 1]} style={[StyleSheet.absoluteFill, { borderRadius: 30 }]} />}
          <T v="heading" color={mode === m ? C.black : C.ink}>{title}</T>
          <T color={mode === m ? C.black : C.ink} style={{ marginTop: 6 }}>{detail}</T>
        </Press>
      ))}
      {step === 5 && mode === 'solo' && <Field label="Days and times that work" value={f.preferred} onChangeText={put('preferred')} multiline placeholder="Weekday evenings after 6, or Saturday mornings" hint="The school will match you with a teacher and confirm the time." />}
      {step === 5 && mode === 'group' && <>
        <Pick options={[{ id: 'all', label: 'All centres' }, ...s.centers.map((c) => ({ id: c.id, label: c.name }))]} value={center} onChange={setCenter} />
        <Gap h={10} />
        {groups.map((g, i) => {
          const left = g.capacity - s.enrolments.filter((e) => e.batchId === g.id).length;
          return <Row key={g.id} left={<Portrait id={g.teacherId} />} title={`${weekdayName(g.weekday)}, ${clockOf(g.time)}`} detail={`${placeOf(s, g)}, with ${by(s.teachers, g.teacherId).name}\n${g.level === 'beginner' ? 'Beginners' : 'Intermediate'}, ${left > 0 ? plural(left, 'place') + ' left' : 'full'}`} onPress={left > 0 ? () => setBatch(g.id) : undefined} right={<Dot on={batchId === g.id} color={TRACK[track!].color} />} last={i === groups.length - 1} />;
        })}
        {!groups.length && <Empty title="No classes here yet" detail="Try the other centre, or go back and choose one to one." />}
      </>}
      {step === 6 && <>
        <Row title={f.name} detail={`Born ${f.dob}`} />
        <Row title={f.guardian} detail={`+91 ${f.phone}\n${f.email}`} />
        <Row title={TRACK[track!].name} detail={b && mode === 'group' ? `${weekdayName(b.weekday)}, ${clockOf(b.time)}, ${placeOf(s, b)}` : `One to one at home. ${f.preferred}`} last />
        <Gap h={12} />
        <Press depth={0.015} accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} onPress={() => setAgreed(!agreed)} style={{ flexDirection: 'row', gap: 14, paddingVertical: 8 }}>
          <Dot on={agreed} color={C.ink} ink={C.paper} />
          <T v="small" style={{ flex: 1 }}>I am this student's parent or guardian, and the school may keep these details to run their classes.</T>
        </Press>
      </>}
    </Page>
  );
}
