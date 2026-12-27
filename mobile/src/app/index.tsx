import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSchool } from '../data/store';
import { Focus } from '../ui/focus';
import { Button, T } from '../ui/kit';
import { Keys, type Key } from '../ui/Keys';
import { Light } from '../ui/Light';
import { Wordmark } from '../ui/Logo';
import { C, GUTTER, isEvening } from '../ui/theme';

// Each bar is one of the school's instruments, and sounds like it.
const bars = (): Key[] => [
  { id: 'a', size: 0.5, color: C.purple, track: 'indian', hint: 'Hear Indian vocals' },
  { id: 'b', size: 0.74, color: C.red, track: 'western', hint: 'Hear Western vocals' },
  { id: 'c', size: 0.98, color: C.ink, track: 'keys', hint: 'Hear the piano' },
  { id: 'd', size: 0.66, color: C.amber, track: 'guitar', hint: 'Hear the guitar' },
  { id: 'e', size: 0.86, color: C.teal, track: 'keys', hint: 'Hear the keyboard' },
];

export default function Welcome() {
  const me = useSchool((s) => s.me);
  useSchool((s) => s.evening);
  const router = useRouter();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  if (me) return <Redirect href={`/${me.role}`} />;
  const w = Math.min(width, 560) - GUTTER * 2;
  return (
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: inset.top + 32, alignItems: 'center' }}>
      <StatusBar style={isEvening() ? 'light' : 'dark'} />
      <Light tone="all" />
      <View style={{ flex: 1, width: w }}>
        <Focus>
          <Wordmark width={Math.min(w, 380)} />
          <T style={{ fontSize: 18, lineHeight: 28, marginTop: 20 }}>Your lessons, music and fees{'\n'}in one place.</T>
        </Focus>
        <View style={{ marginTop: 28, gap: 10 }}>
          <Button label="Sign in" onPress={() => router.push('/sign-in')} />
          <Button kind="paper" label="Join the school" onPress={() => router.push('/join')} />
        </View>
      </View>
      <Keys keys={bars()} gap={0.2} wait={260} width={w} height={Math.max(110, Math.min(height * 0.5, height - inset.top - 360))} />
    </View>
  );
}
