import { useLocalSearchParams } from 'expo-router';
import { by, batchOf, useSchool } from '../../data/store';
import { Dot, Row, Section, T } from '../../ui/kit';
import { Page } from '../../ui/Page';
import { playNote } from '../../ui/sound';
import { TRACK } from '../../ui/theme';

export default function CoursePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useSchool();
  const b = batchOf(s, by(s.enrolments, id));
  const c = s.courses.find((x) => x.track === b.track)!;
  const done = s.progress[id] ?? [];
  return (
    <Page back title={`${c.body}, ${c.level}`}>
      <T soft>Tick a lesson when you finish it.</T>
      {c.modules.map((m) => (
        <Section key={m.title} top={32}>{m.title}</Section>
      )).flatMap((h, i) => [h, ...c.modules[i].lessons.map((l, n) => {
        const on = done.includes(l.id);
        return <Row key={l.id} title={l.title} detail={l.kind} right={<Dot on={on} color={TRACK[b.track].color} />} onPress={() => { if (!on) playNote(n + 1, b.track); s.toggleLesson(id, l.id); }} last={n === c.modules[i].lessons.length - 1} />;
      })])}
    </Page>
  );
}
