import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { by, first, useSchool } from '../../data/store';
import { beforeClass, useChild } from '../../ui/child';
import { Portrait } from '../../ui/Portrait';
import { Button, Gap, T } from '../../ui/kit';
import { Page } from '../../ui/Page';
import { Player } from '../../ui/Player';
import { fitted, useColumn } from '../../ui/Screen';
import { playNote } from '../../ui/sound';

export default function Play() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useSchool();
  const { classes } = useChild();
  const w = useColumn();
  const a = by(s.assignments, id);
  const m = by(s.materials, a.materialId);
  return (
    <Page back tone={m.track} short={m.title} footer={<Button kind={a.practised ? 'paper' : 'ink'} label={a.practised ? 'Practised. Undo' : 'Mark as practised'} onPress={() => { if (!a.practised) playNote(4, m.track); s.practise(id); }} />}>
      <Gap h={20} />
      <T v="item">{a.practised ? 'Practised' : `Practise ${beforeClass(a, classes)}`}</T>
      <T v="display" style={fitted(m.title, 46, w)}>{m.title}</T>
      <Gap h={40} />
      {m.recording && <><Player recording={m.recording} /><Gap h={36} /></>}
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Portrait id={m.teacherId} width={58} />
        <View style={{ flex: 1 }}>
          <T v="heading">From {first(by(s.teachers, m.teacherId).name)}</T>
          <T style={{ marginTop: 6, fontFamily: 'Lexend_400Regular' }}>{a.note}</T>
        </View>
      </View>
    </Page>
  );
}
