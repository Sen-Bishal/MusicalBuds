import { useRouter } from 'expo-router';
import { monthName } from '../../data/dates';
import { batchOf, by, studentOf } from '../../data/store';
import { Empty, Gap, Row, Section, T, Tile } from '../../ui/kit';
import { Screen, TopLine } from '../../ui/Screen';
import { useTeaching } from '../../ui/teaching';
import { C, TRACK } from '../../ui/theme';

export default function Reports() {
  const { s, drafts } = useTeaching();
  const router = useRouter();
  const line = (r: (typeof drafts)[number], i: number, all: typeof drafts) => {
    const e = by(s.enrolments, r.enrolmentId);
    return <Row key={r.id} left={<Tile color={TRACK[batchOf(s, e).track].color} text={studentOf(s, e.id).name} />} title={studentOf(s, e.id).name} detail={monthName(r.month)} onPress={() => router.push(`/report/${r.id}`)} last={i === all.length - 1} />;
  };
  const sent = s.reports.filter((r) => r.approved && batchOf(s, by(s.enrolments, r.enrolmentId)).teacherId === s.me?.id);
  return (
    <Screen wash={C.teal} short="Reports" stage={<><TopLine /><Gap h={8} /><T v="title">Reports</T><T soft style={{ marginTop: 4 }}>Written from your private remarks. Read each one before the parent does.</T></>}>
      <Section top={28}>To approve</Section>
      {drafts.map(line)}
      {!drafts.length && <Empty title="Nothing to approve" detail="New drafts arrive at the end of the month." />}
      {sent.length > 0 && <><Section>Shared with parents</Section>{sent.map(line)}</>}
    </Screen>
  );
}
