import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { nearIn } from '../../data/dates';
import { by } from '../../data/store';
import { dueOf, useChild } from '../../ui/child';
import { Button, Empty, Gap, Row, Section, T, Tile } from '../../ui/kit';
import { Keys } from '../../ui/Keys';
import { Player } from '../../ui/Player';
import { fitted, Names, Screen, TopLine, useColumn } from '../../ui/Screen';
import { ahead, marked } from '../../ui/theme';

export default function Learn() {
  const { s, names, e, b, t, classes } = useChild();
  const router = useRouter();
  const w = useColumn();
  if (!e) return <Screen stage={<TopLine />} />;
  const work = s.assignments.filter((a) => a.enrolmentId === e.id);
  const top = work.find((a) => !a.practised) ?? work[0];
  const rest = work.filter((a) => a !== top);
  const song = top && by(s.materials, top.materialId);
  const homework = [...classes].reverse().find((a) => a.session.homework)?.session;
  const course = b.level === 'intermediate' ? s.courses.find((c) => c.track === b.track) : undefined;
  const line = <TopLine><Names items={names} value={e.id} onChange={s.setChild} /></TopLine>;

  const list = (skip: boolean) => {
    const items = skip ? rest : work;
    return items.length > 0 && (
      <>
        <Section>{skip ? 'Also this week' : 'From your teacher'}</Section>
        {items.map((a, i) => <Row key={a.id} left={<Tile color={t.color} icon={by(s.materials, a.materialId).recording ? 'play' : 'note'} />} title={by(s.materials, a.materialId).title} detail={a.practised ? 'Practised' : `Before ${nearIn(dueOf(a, classes))}`} onPress={() => router.push(`/play/${a.id}`)} last={i === items.length - 1} />)}
      </>
    );
  };
  const notes = homework && <><Section>Homework from class</Section><T soft>{homework.homework}</T></>;

  if (course) {
    const all = course.modules.flatMap((m) => m.lessons);
    const done = s.progress[e.id] ?? [];
    const now = all.find((l) => !done.includes(l.id));
    return (
      <Screen
        tone={b.track}
        on={e.id}
        short={course.level}
        stage={
          <>
            {line}
            <Gap h={22} />
            <T v="item">{course.body}</T>
            <T v="display">{course.level}</T>
            <Gap h={12} />
            <T style={{ fontFamily: 'Lexend_400Regular' }}>{now ? `Next lesson: ${now.title}` : 'Every lesson is done. Your certificate comes after the exam.'}</T>
            <Gap h={18} />
            {now && <Button small label="Continue" onPress={() => router.push(`/course/${e.id}`)} />}
            <Gap h={32} />
          </>
        }
        base={<Keys width={w} height={136} gap={0.16} keys={all.map((l) => ({ id: l.id, size: done.includes(l.id) ? 1 : l === now ? 0.6 : 0.34, track: b.track, ...(done.includes(l.id) ? marked(t.color) : ahead()), hint: `${l.title}, ${done.includes(l.id) ? 'done' : 'not done'}` }))} />}
      >
        <View style={{ height: 56, justifyContent: 'center' }}><T v="small" soft>{done.length} of {all.length} lessons done.</T></View>
        <View style={{ marginTop: 0 }}>
          {course.modules.map((m, i) => {
            const n = m.lessons.filter((l) => done.includes(l.id)).length;
            return <Row key={m.title} title={m.title} detail={n === m.lessons.length ? 'Done' : `${n} of ${m.lessons.length} lessons done`} onPress={() => router.push(`/course/${e.id}`)} last={i === course.modules.length - 1} />;
          })}
        </View>
        {list(false)}
        {notes}
      </Screen>
    );
  }
  return (
    <Screen
      tone={song ? b.track : undefined}
      on={e.id}
      short={song?.title ?? 'Practice'}
      stage={
        <>
          {line}
          <Gap h={22} />
          {song ? (
            <>
              <T v="item">{top.practised ? 'Practised' : `Practise before ${nearIn(dueOf(top, classes))}`}</T>
              <T v="display" style={{ ...fitted(song.title, 46, w), marginTop: 2 }}>{song.title}</T>
              <T style={{ marginTop: 10, fontFamily: 'Lexend_400Regular' }}>{top.note}</T>
              <Gap h={26} />
              {song.recording && <><Player key={top.id} recording={song.recording} /><Gap h={26} /></>}
            </>
          ) : <Empty title="Nothing to practise yet" detail="Songs and exercises appear here when the teacher shares them." />}
        </>
      }
    >
      {song && <><Gap h={20} /><Button kind={top.practised ? 'quiet' : 'ink'} label={top.practised ? 'Mark as not practised' : 'Mark as practised'} onPress={() => s.practise(top.id)} /></>}
      {list(true)}
      {notes}
    </Screen>
  );
}
