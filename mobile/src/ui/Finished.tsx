import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Focus } from './focus';
import { Button, T } from './kit';
import { Keys } from './Keys';
import { MOVE } from './motion';
import { Light } from './Light';
import { useColumn } from './Screen';
import { ahead, C, isEvening, marked, TONE, type Tone } from './theme';

/** The end of a flow: the colour rises like a key from the bottom edge, and a chord stands up in it. */
export function Finished({ tone, title, children, onDone }: { tone: Tone; title: string; children: string; onDone: () => void }) {
  const track = tone === 'paper' || tone === 'all' ? undefined : tone;
  const inset = useSafeAreaInsets();
  const still = useReducedMotion();
  const w = useColumn();
  const { height } = useWindowDimensions();
  const top = inset.top + (height < 640 ? 32 : 56);
  const [words, setWords] = useState(0);
  // The chord takes the room the words leave, so it never stands in front of the button.
  const room = words ? Math.min(height * 0.42, height - top - words - 16) : 0;
  const up = useSharedValue(still ? 1 : 0);
  useEffect(() => { up.value = still ? 1 : withSpring(1, MOVE); }, [up, still]);
  const field = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - up.value) * height }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: C.paper }, field]}>
      <StatusBar style={isEvening() ? 'light' : 'dark'} />
      <Light tone={tone} />
      <View style={{ flex: 1, paddingTop: top, alignItems: 'center' }}>
        <ScrollView style={{ flex: 1, width: '100%' }} contentContainerStyle={{ width: w, alignSelf: 'center', paddingBottom: 24 }} showsVerticalScrollIndicator={false} onContentSizeChange={(_, h) => setWords(h)} accessibilityLiveRegion="polite">
          <Focus>
            <T v="display" style={{ fontSize: 56, lineHeight: 60, letterSpacing: -2.6 }}>{title}</T>
            <T style={{ fontSize: 18, lineHeight: 28, marginTop: 14 }}>{children}</T>
          </Focus>
          <Button label="Done" onPress={onDone} style={{ marginTop: 32 }} />
        </ScrollView>
        {room > 70 && <Keys width={w} height={room} gap={0.2} wait={160} keys={[
          { id: '1', size: 0.62, track, ...ahead(), hint: 'Play a note' },
          { id: '2', size: 0.96, track, ...marked(TONE[tone]), hint: 'Play a note' },
          { id: '3', size: 0.78, track, ...ahead(), hint: 'Play a note' },
        ]} />}
      </View>
    </Animated.View>
  );
}
