import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { Icon, T } from './kit';
import { GLOW } from './Light';
import { FADE, QUICK } from './motion';
import { Press } from './Press';
import { forRecording, RECORDINGS } from './sound';
import { C, FONT, isEvening, SHADOW } from './theme';

const N = 36;
const TALL = 112;
const SHAPE = Array.from({ length: N }, (_, i) => 0.26 + 0.7 * Math.abs(Math.sin(i * 0.82) * Math.cos(i * 0.29 + 0.5)));
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const Bars = ({ color }: { color: string }) => (
  <View style={{ flexDirection: 'row', height: TALL, alignItems: 'flex-end', gap: 4, width: '100%' }}>
    {SHAPE.map((h, i) => <View key={i} style={{ flex: 1, height: TALL * h, borderRadius: 3, backgroundColor: color }} />)}
  </View>
);

/** A recording drawn as the logo's bars. It fills with ink as it plays. Drag across it to find a place. */
export function Player({ recording }: { /** One of the samples, or the address of a teacher's own file */ recording: string }) {
  const r = recording in RECORDINGS ? RECORDINGS[recording as keyof typeof RECORDINGS] : { file: recording, seconds: 1 };
  const still = useReducedMotion();
  const player = useAudioPlayer(r.file, { updateInterval: 250 });
  const st = useAudioPlayerStatus(player);
  const [slow, setSlow] = useState(false);
  const [w, setW] = useState(1);
  const tight = w > 1 && w < 300;
  const length = st.duration || r.seconds;
  const rate = slow ? 0.6 : 1;
  const at = useSharedValue(0);
  const alive = useSharedValue(0);
  const held = useSharedValue(false);
  useEffect(() => { forRecording(true); return () => forRecording(false); }, []);
  // The player reports four times a second; glide to the end between reports so the ink never steps.
  useEffect(() => {
    if (held.value) return;
    const now = Math.min(1, st.currentTime / length);
    cancelAnimation(at);
    if (Math.abs(at.value - now) > 0.03 || !st.playing) at.value = withTiming(now, { duration: 160 });
    else at.value = withTiming(1, { duration: Math.max(0, ((1 - at.value) * length * 1000) / rate), easing: Easing.linear });
  }, [st.currentTime, st.playing, length, rate, at, held]);
  useEffect(() => { alive.value = withTiming(st.playing ? 1 : 0, FADE); }, [st.playing, alive]);

  const toggle = () => {
    if (st.playing) { player.pause(); return; }
    if (st.currentTime / length > 0.98) player.seekTo(0).catch(() => {});
    player.play();
  };
  const pace = () => { player.shouldCorrectPitch = true; player.setPlaybackRate(slow ? 1 : 0.6); setSlow(!slow); };
  const find = (x: number) => Math.max(0, Math.min(1, x / w));
  const scrub = Gesture.Pan().runOnJS(true).activeOffsetX([-6, 6]).failOffsetY([-16, 16])
    .onStart(() => { held.value = true; cancelAnimation(at); })
    .onUpdate((e) => { at.value = find(e.x); })
    .onEnd((e) => { player.seekTo(find(e.x) * length).catch(() => {}).finally(() => { held.value = false; }); });
  const jump = Gesture.Tap().runOnJS(true).onEnd((e) => { at.value = withSpring(find(e.x), QUICK); player.seekTo(find(e.x) * length).catch(() => {}); });

  // The window slides one way and the bars inside it the other, so the ink grows without a new layout each frame.
  const ink = useAnimatedStyle(() => ({ transform: [{ translateX: (at.value - 1) * w }] }));
  const inkBars = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - at.value) * w }] }));
  const lamp = useAnimatedStyle(() => ({ opacity: still ? 0 : alive.value * 0.75, transform: [{ translateX: at.value * w - 110 }] }));
  const playIcon = useAnimatedStyle(() => ({ opacity: 1 - alive.value, transform: [{ scale: 1 - alive.value * 0.4 }] }));
  const pauseIcon = useAnimatedStyle(() => ({ opacity: alive.value, transform: [{ scale: 0.6 + alive.value * 0.4 }] }));
  return (
    <View>
      <GestureDetector gesture={Gesture.Exclusive(scrub, jump)}>
        <View accessible accessibilityRole="progressbar" accessibilityLabel={`Recording, ${mmss(st.currentTime)} of ${mmss(length)}`} onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: TALL }}>
          <Animated.Image source={GLOW} tintColor={C.white} style={[{ position: 'absolute', width: 220, height: 220, top: TALL - 150 }, lamp]} />
          <View style={{ opacity: isEvening() ? 0.26 : 0.72 }}><Bars color={C.white} /></View>
          <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}><Animated.View style={[{ width: w, height: TALL, overflow: 'hidden' }, ink]}><Animated.View style={[{ width: w }, inkBars]}><Bars color={C.ink} /></Animated.View></Animated.View></View>
        </View>
      </GestureDetector>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: tight ? 8 : 14, marginTop: 20 }}>
        <Press depth={0.09} accessibilityRole="button" accessibilityLabel={st.playing ? 'Pause' : 'Play'} onPress={toggle} style={{ width: 68, height: 68, borderRadius: 25, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', ...SHADOW.button }}>
          <LinearGradient colors={isEvening() ? ['#FFFFFF', '#E9E6EE'] : ['#1E1E22', '#000000']} style={[StyleSheet.absoluteFill, { borderRadius: 25 }]} />
          <Animated.View style={[{ position: 'absolute' }, playIcon]}><Icon name="play" color={C.paper} size={28} fill /></Animated.View>
          <Animated.View style={[{ position: 'absolute' }, pauseIcon]}><Icon name="pause" color={C.paper} size={28} /></Animated.View>
        </Press>
        <T v="small" maxFontSizeMultiplier={1.2} style={{ flex: 1, fontVariant: ['tabular-nums'], fontFamily: FONT.medium }}>{`${mmss(st.currentTime)} of\u00a0${mmss(length)}`}</T>
        <Press depth={0.06} accessibilityRole="switch" accessibilityState={{ checked: slow }} accessibilityLabel="Play slowly" onPress={pace} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: tight ? 10 : 14, borderRadius: 16, backgroundColor: slow ? C.ink : C.glass }}>
          <T v="small" color={slow ? C.paper : C.ink} style={{ fontFamily: FONT.medium }}>Slow down</T>
        </Press>
      </View>
    </View>
  );
}
