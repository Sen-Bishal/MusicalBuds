import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { clockOf, plural, weekdayName } from '../../data/dates';
import { Button, Tile, Empty, Field, Gap, Pick, Row, Section, T } from '../../ui/kit';
import { Screen, TopLine } from '../../ui/Screen';
import { success } from '../../ui/sound';
import { useTeaching } from '../../ui/teaching';
import { C, TRACK } from '../../ui/theme';

export default function Practice() {
  const { s } = useTeaching();
  const mine = s.batches.filter((b) => b.teacherId === s.me?.id);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [kind, setKind] = useState<'song' | 'exercise'>('song');
  const [batch, setBatch] = useState(mine[0]?.id);
  const [file, setFile] = useState<{ name: string; uri: string }>();
  const shared = s.materials.filter((m) => m.teacherId === s.me?.id);
  const choose = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: 'audio/*' });
    if (!r.canceled) setFile({ name: r.assets[0].name, uri: r.assets[0].uri });
  };
  const share = () => {
    s.assign({ title: title.trim(), kind, batchId: batch!, note: note.trim(), recording: file?.uri });
    success();
    setOpen(false); setTitle(''); setNote(''); setFile(undefined);
  };
  return (
    <Screen wash={C.teal} short="Practice" stage={<><TopLine /><Gap h={8} /><T v="title">{open ? 'Share something to practise' : 'Practice'}</T></>}>
      <Gap h={18} />
      {open ? (
        <>
          <Pick options={[{ id: 'song', label: 'Song' }, { id: 'exercise', label: 'Exercise' }]} value={kind} onChange={setKind} />
          <Gap h={22} />
          <Field label="Name" value={title} onChangeText={setTitle} />
          <Field label="What should they work on?" value={note} onChangeText={setNote} multiline />
          <Row title={file?.name ?? 'Add a recording'} detail={file ? 'In this preview the file stays on your phone' : 'Optional'} onPress={choose} last />
          <Section top={16}>Who is it for?</Section>
          <Gap h={8} />
          <Pick options={mine.map((b) => ({ id: b.id, label: `${TRACK[b.track].name}, ${weekdayName(b.weekday).slice(0, 3)} ${clockOf(b.time)}` }))} value={batch} onChange={setBatch} />
          <Gap h={28} />
          <Button label="Share with the class" disabled={title.trim().length < 2 || !batch} onPress={share} />
          <Gap h={10} />
          <Button kind="quiet" label="Cancel" onPress={() => setOpen(false)} />
        </>
      ) : (
        <>
          <Button label="Share a song or exercise" onPress={() => setOpen(true)} />
          <Section>Shared so far</Section>
          {shared.map((m, i) => {
            const to = s.assignments.filter((a) => a.materialId === m.id);
            const done = to.filter((a) => a.practised).length;
            return <Row key={m.id} left={<Tile color={TRACK[m.track].color} icon="note" />} title={m.title} detail={to.length ? `${done} of ${plural(to.length, 'student')} practised` : 'Not given to a class'} last={i === shared.length - 1} />;
          })}
          {!shared.length && <Empty title="Nothing shared yet" detail="What you share shows up in the student's app straight away." />}
        </>
      )}
    </Screen>
  );
}
