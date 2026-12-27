import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { clock, dayDate, plural } from '../../data/dates';
import { batchOf, by, first, placeOf, studentOf } from '../../data/store';
import { Button, Field, Gap, Row, Section, T, Tile } from '../../ui/kit';
import { Screen, TopLine } from '../../ui/Screen';
import { success } from '../../ui/sound';
import { classLabel } from '../../ui/teaching';
import { C, TRACK } from '../../ui/theme';
import { useLive } from '../../ui/useLive';

export default function Inbox() {
  const s = useLive();
  const router = useRouter();
  const [no, setNo] = useState<string>();
  const [why, setWhy] = useState('');
  const asks = s.requests.filter((r) => r.status === 'pending').sort((a, b) => a.at - b.at);
  const joins = s.registrations.filter((r) => r.status === 'waiting');
  const late = s.sessions.filter((c) => !c.logged && c.start + c.minutes * 60_000 < Date.now());
  const n = asks.length + joins.length;
  return (
    <Screen
      tone={n ? 'indian' : undefined}
      short={n ? `${n} waiting` : 'All clear'}
      stage={
        <>
          <TopLine><T v="heading">The school</T></TopLine>
          <Gap h={20} />
          <T v="display">{n ? `${n} waiting` : 'All clear'}</T>
          <Gap h={8} />
          <T style={{ fontFamily: 'Lexend_400Regular' }}>{n ? [asks.length && plural(asks.length, 'class change'), joins.length && plural(joins.length, 'new student')].filter(Boolean).join(' and ') + '.' : 'New requests and forms will show up here.'}</T>
          <Gap h={28} />
        </>
      }
    >
      {asks.length > 0 && <Section top={28}>Class changes</Section>}
      {asks.map((r) => {
        const from = by(s.sessions, r.fromId);
        const to = r.toSessionId ? by(s.sessions, r.toSessionId) : by(s.slots, r.toSlotId);
        const b = batchOf(s, by(s.enrolments, r.enrolmentId));
        const where = r.toSessionId ? placeOf(s, by(s.batches, by(s.sessions, r.toSessionId).batchId)) : 'At home';
        const kid = studentOf(s, r.enrolmentId).name;
        return (
          <Animated.View key={r.id} layout={LinearTransition.duration(260)} exiting={FadeOut.duration(180)} style={{ paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: C.line }}>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <Tile color={TRACK[b.track].color} text={kid} />
              <View style={{ flex: 1 }}>
                <T v="item">{kid}</T>
                <T v="small" soft style={{ marginTop: 3 }}>{r.kind === 'makeup' ? 'Will miss' : 'Wants to move'} {dayDate(from.start)}, {clock(from.start)}</T>
              </View>
            </View>
            <T v="heading" style={{ marginTop: 14, fontSize: 24, lineHeight: 30, letterSpacing: -0.8 }}>{dayDate(to.start)}, {clock(to.start)}</T>
            <T v="small" soft>{where}, with {by(s.teachers, to.teacherId).name}</T>
            {no === r.id ? (
              <View style={{ marginTop: 16 }}>
                <Field label={`Why not? ${first(kid)}'s parent will see this.`} value={why} onChangeText={setWhy} autoFocus />
                <View style={{ flexDirection: 'row', gap: 8 }}><Button small label="Turn down" disabled={why.trim().length < 3} onPress={() => { s.answer(r.id, false, why.trim()); setNo(undefined); }} /><Button small kind="quiet" label="Go back" onPress={() => setNo(undefined)} /></View>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}><Button small label="Confirm" onPress={() => { s.answer(r.id, true); success(); }} /><Button small kind="quiet" label="Turn down" onPress={() => { setNo(r.id); setWhy(''); }} /></View>
            )}
          </Animated.View>
        );
      })}
      {joins.length > 0 && <Section>New students</Section>}
      {joins.map((r, i) => <Row key={r.id} left={<Tile color={TRACK[r.track].color} text={r.name} />} title={r.name} detail={`${TRACK[r.track].name}, ${r.mode === 'solo' ? 'one to one' : 'group'}`} onPress={() => router.push(`/admit/${r.id}`)} last={i === joins.length - 1} />)}
      {late.length > 0 && <Section>Classes not filled in</Section>}
      {late.map((c, i) => <Row key={c.id} left={<Tile color={classLabel(s, c).t.color} icon="clock" />} title={by(s.teachers, c.teacherId).name} detail={`${classLabel(s, c).title}, ${dayDate(c.start)}`} last={i === late.length - 1} />)}
    </Screen>
  );
}
