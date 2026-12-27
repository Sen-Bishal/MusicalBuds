import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { clock, date, midnight, monthKey, monthName, near, nearIn, plural, rupees } from '../../data/dates';
import { blocked, by, first, isLate, placeOf, total } from '../../data/store';
import { asKey, beforeClass, dayOf, inMonth, nextClass, peekAt, teacherOf, useChild, useNow } from '../../ui/child';
import { Button, Gap, Row, T, Tile } from '../../ui/kit';
import { Keys } from '../../ui/Keys';
import { Portrait } from '../../ui/Portrait';
import { fitted, Names, Screen, TopLine, useColumn } from '../../ui/Screen';
import { FONT } from '../../ui/theme';

/** Home answers the question of the day: when and where, what was learned, or what to practise. */
export default function Home() {
  const { s, names, e, b, t, name, classes } = useChild();
  const router = useRouter();
  const w = useColumn();
  // The keys should show on the first view, also on the smallest phones.
  const small = useWindowDimensions().height < 640;
  const BIG = small ? { fontSize: 40, lineHeight: 44 } : { fontSize: 54, lineHeight: 58 };
  const g = small ? 12 : 18;
  const real = useNow();
  if (!e) return <Screen stage={<TopLine />}><T v="title">No classes yet</T><Gap h={8} /><T soft>The school will add a class to your account.</T></Screen>;

  const now = s.peek ? peekAt(classes, s.peek, real) : real;
  const day = dayOf(classes, now);
  const next = nextClass(classes, now);
  const ahead = classes.filter((a) => a.session.start > now).slice(0, 2);
  const recent = [...classes.filter((a) => a.session.start <= now).slice(-(5 - ahead.length)), ...ahead];
  const month = monthKey(now);
  const attended = inMonth(classes, month).filter((a) => a.mark === 'present').length;
  const todo = s.assignments.find((a) => a.enrolmentId === e.id && !a.practised);
  const song = todo && by(s.materials, todo.materialId);
  const due = s.invoices.filter((i) => i.enrolmentId === e.id && !i.paid).sort((x, y) => x.due - y.due)[0];
  const report = s.reports.filter((r) => r.enrolmentId === e.id && r.approved).sort((x, y) => y.month.localeCompare(x.month))[0];

  const where = (a: typeof classes[number]) => { const x = by(s.batches, a.session.batchId); return x.centerId ? `${placeOf(s, x)} centre` : 'At your home'; };
  const who = (id: string, line: string, detail: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: g }}>
      <Portrait id={id} width={46} />
      <View style={{ flex: 1 }}><T v="item">{line}</T><T style={{ fontFamily: FONT.regular }}>{detail}</T></View>
    </View>
  );
  const cannot = (a: typeof classes[number]) => (a.mark === 'requested'
    ? <T v="item">Waiting for the school to confirm your change.</T>
    : <Button small kind="paper" label="Can't make it?" onPress={() => router.push(blocked(s, e.id, a.session) ? `/class/${a.session.id}` : `/move/${a.session.id}`)} />);
  const practise = todo && song && <Button small label={day.kind === 'quiet' ? 'Practise now' : song.title.length > 16 ? 'Practise the song' : `Practise ${song.title}`} onPress={() => router.push(`/play/${todo.id}`)} />;

  let short = name;
  let hero: ReactNode;
  // Whatever the hero already says is left out of the list below it.
  let showsSong = false;
  let showsNext = false;
  if (day.kind === 'before' || (day.kind === 'quiet' && !song && next)) {
    const a = day.kind === 'before' ? day.a : next!;
    const bring = by(s.batches, a.session.batchId).bring;
    const home = !by(s.batches, a.session.batchId).centerId;
    showsNext = true;
    short = `${near(a.session.start, now)}, ${clock(a.session.start)}`;
    hero = (
      <>
        <T v="item">{t.name} class</T>
        <T v="display" style={{ ...BIG, marginTop: 2 }} adjustsFontSizeToFit numberOfLines={1}>{near(a.session.start, now)}</T>
        <T v="display" style={{ ...BIG, fontFamily: FONT.light }}>{clock(a.session.start)}</T>
        {who(a.session.teacherId, home ? `${first(teacherOf(s, a.session.teacherId))} comes to you` : where(a), home ? 'Class at home' : `With ${teacherOf(s, a.session.teacherId)}`)}
        {day.kind === 'before' && !!bring && <T style={{ marginTop: 14, fontFamily: FONT.regular }}>{home ? `Have ${bring} ready.` : `Bring ${bring}.`}</T>}
        <Gap h={g} />
        {cannot(a)}
      </>
    );
  } else if (day.kind === 'during') {
    const c = day.a.session;
    short = 'In class now';
    hero = (
      <>
        <T v="item">{t.name} class</T>
        <T v="display" style={{ ...BIG, marginTop: 2 }} adjustsFontSizeToFit numberOfLines={1}>In class</T>
        <T v="display" style={{ ...BIG, fontFamily: FONT.light }} adjustsFontSizeToFit numberOfLines={1}>until {clock(c.start + c.minutes * 60_000)}</T>
        {who(c.teacherId, where(day.a), `With ${teacherOf(s, c.teacherId)}`)}
      </>
    );
  } else if (day.kind === 'after') {
    const { session: c, mark } = day.a;
    const teacher = first(teacherOf(s, c.teacherId));
    const missed = mark === 'absent';
    short = missed ? `${name} missed class` : `What ${name} learned`;
    showsSong = !!song;
    hero = (
      <>
        <T v="item">{t.name}, {nearIn(c.start, now)}</T>
        <T v="display" style={{ ...fitted(`${name} learned`, small ? 34 : 44, w), marginTop: 2 }}>{!c.logged ? 'Class is done' : missed ? `${name} missed this one` : `What ${name} learned`}</T>
        <View style={{ flexDirection: 'row', gap: 14, marginTop: g }}>
          <Portrait alone id={c.teacherId} width={46} />
          <View style={{ flex: 1 }}>
            <T v="item">{c.logged ? c.flow : `${teacher} will write what the class did. It shows here as soon as that is ready.`}</T>
            {c.logged && !!c.homework && <T style={{ marginTop: 8, fontFamily: FONT.regular }}>At home: {c.homework[0].toLowerCase() + c.homework.slice(1)}</T>}
          </View>
        </View>
        {practise && <><Gap h={g} />{practise}</>}
      </>
    );
  } else if (song && todo) {
    showsSong = true;
    short = song.title;
    hero = (
      <>
        <T v="item">No class today. Time to practise</T>
        <T v="display" style={{ ...fitted(song.title, BIG.fontSize, w), marginTop: 2 }}>{song.title}</T>
        <View style={{ flexDirection: 'row', gap: 14, marginTop: g }}>
          <Portrait alone id={song.teacherId} width={46} />
          <T style={{ flex: 1, fontFamily: FONT.regular }}>{todo.note}</T>
        </View>
        <Gap h={g} />
        {practise}
      </>
    );
  } else hero = <><T v="display">No class booked</T><Gap h={8} /><T>The school will add the next one here.</T></>;

  const rows = [
    !showsNext && next && midnight(next.session.start) >= midnight(now) && { key: 'next', left: <Tile color={t.color} mark={String(new Date(next.session.start).getDate())} />, title: `Next class ${nearIn(next.session.start, now)}`, detail: next.mark === 'requested' ? 'Waiting for the school to confirm your change' : `${clock(next.session.start)}, ${where(next).replace('At', 'at')}`, onPress: () => router.push(`/class/${next.session.id}`) },
    !showsSong && todo && song && { key: 'song', left: <Tile color={t.color} icon={song.recording ? 'play' as const : 'note' as const} />, title: song.title, detail: `To practise ${beforeClass(todo, classes, now)}`, onPress: () => router.push(`/play/${todo.id}`) },
    due && { key: 'fee', left: <Tile color={t.color} quiet icon="rupee" />, title: `${monthName(due.month)} fee`, detail: isLate(due) ? `Was due ${date(due.due)}` : `Due ${nearIn(due.due, now)}`, value: rupees(total(due)), onPress: () => router.push(`/pay/${due.id}`) },
    report && { key: 'report', left: <Tile color={t.color} quiet icon="page" />, title: `${monthName(report.month)} report`, detail: `How ${name} is getting on`, onPress: () => router.push(`/report/${report.id}`) },
  ].filter((x) => !!x);

  return (
    <Screen
      tone={b.track}
      on={`${e.id}${day.kind}`}
      short={short}
      stage={
        <>
          <TopLine><Names items={names} value={e.id} onChange={s.setChild} /></TopLine>
          <Gap h={small ? 4 : 22} />
          {hero}
          <Gap h={small ? 22 : 34} />
        </>
      }
      base={<Keys width={w} height={small ? 128 : 172} gap={0.16} keys={recent.map((a) => asKey(a, b.track))} onPress={(k) => router.push(`/class/${k.id}`)} />}
    >
      <View style={{ minHeight: 56, justifyContent: 'center' }}>
        <T v="small" soft>{attended ? `${name} came to ${plural(attended, 'class', 'classes')} in ${monthName(month)}.` : 'Tap a date to open that class.'}</T>
      </View>
      {rows.map(({ key, ...x }, i) => <Row key={key} {...x} last={i === rows.length - 1} />)}
    </Screen>
  );
}
