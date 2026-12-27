import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { clock, dayNumber, near } from '../../data/dates';
import { by, first } from '../../data/store';
import { Button, Gap, Row, Section, T, Tile } from '../../ui/kit';
import { Keys } from '../../ui/Keys';
import { Screen, TopLine, useColumn } from '../../ui/Screen';
import { classLabel, useTeaching, whoIn } from '../../ui/teaching';
import { ahead as unmarked, FONT, marked } from '../../ui/theme';

export default function Today() {
  const { s, mine, toLog, today, ahead } = useTeaching();
  const router = useRouter();
  const w = useColumn();
  if (s.me?.role !== 'teacher') return null;
  const log = toLog[0];
  const main = log ?? today[0] ?? ahead[0];
  const rest = [...toLog, ...today, ...ahead].filter((c) => c !== main);
  const me = first(by(s.teachers, s.me.id).name);
  if (!main) return <Screen stage={<><TopLine><T v="heading">{me}</T></TopLine><Gap h={24} /><T v="display">No classes yet</T><Gap h={8} /><T soft>The school adds your classes here.</T></>} />;
  const l = classLabel(s, main);
  // The same keys parents see: tall once a class has happened, black once it is filled in (lit, in the evening).
  const past = mine.filter((c) => c.start < Date.now());
  const recent = [...past.slice(-4), ...mine.slice(past.length, past.length + 2)];
  const list = (title: string, items: typeof rest) => items.length > 0 && (
    <>
      <Section>{title}</Section>
      {items.map((c, i) => {
        const x = classLabel(s, c);
        const open = c.start < Date.now();
        return <Row key={c.id} left={<Tile color={x.t.color} mark={dayNumber(c.start)} />} title={`${near(c.start)}, ${clock(c.start)}`} detail={`${x.title}, ${x.place}\n${whoIn(s, c)}`} value={open ? 'Fill in' : undefined} onPress={() => router.push(`/log/${c.id}`)} last={i === items.length - 1} />;
      })}
    </>
  );
  return (
    <Screen
      tone={l.b.track}
      on={main.id}
      short={`${near(main.start)}, ${clock(main.start)}`}
      stage={
        <>
          <TopLine><T v="heading">{me}</T></TopLine>
          <Gap h={22} />
          <T v="item">{l.title}, {l.place}</T>
          <T v="display" style={{ fontSize: 54, lineHeight: 58, marginTop: 2 }} adjustsFontSizeToFit numberOfLines={1}>{near(main.start)}</T>
          <T v="display" style={{ fontSize: 54, lineHeight: 58, fontFamily: FONT.light }}>{clock(main.start)}</T>
          <T style={{ marginTop: 10, fontFamily: FONT.regular }}>{log ? 'This class still needs attendance and notes.' : whoIn(s, main)}</T>
          <Gap h={18} />
          <Button small kind={log ? 'ink' : 'paper'} label={log ? 'Fill in this class' : 'See the class'} onPress={() => router.push(`/log/${main.id}`)} />
          <Gap h={34} />
        </>
      }
      base={<Keys width={w} height={150} gap={0.16} keys={recent.map((c) => ({ id: c.id, label: dayNumber(c.start), size: c.logged || c.start < Date.now() ? 1 : 0.6, track: by(s.batches, c.batchId).track, ...(c.logged ? marked(classLabel(s, c).t.color) : unmarked()), hint: `${near(c.start)}, ${c.logged ? 'filled in' : c.start < Date.now() ? 'needs filling in' : 'coming up'}` }))} onPress={(k) => router.push(`/log/${k.id}`)} />}
    >
      <View />
      {list('Also to fill in', rest.filter((c) => c.start < Date.now()))}
      {list('Coming up', rest.filter((c) => c.start >= Date.now()).slice(0, 6))}
    </Screen>
  );
}
