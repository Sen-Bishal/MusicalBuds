import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useImperativeHandle, useMemo, useRef, type Ref, type RefObject } from 'react';
import { Pressable, StyleSheet, View, type DimensionValue, type GestureResponderEvent, type HostInstance } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { T } from './kit';
import { GLOW } from './Light';
import { playNote, useNotes } from './sound';
import { BAR_ROUND, C, face, FONT, SHADOW } from './theme';
import { growFrom } from './grow';
import { MOVE, QUICK, RELEASE, spring } from './motion';
import type { Track } from '../data/types';

export type Key = { id: string; /** 0 to 1 of the full height */ size: number; color: string; label?: string; labelColor?: string; hint?: string; /** Stays softly lit, in the evening */ lit?: boolean; /** Whose touch and sound it has */ track?: Track };
type Handle = { hit: () => void };
// A key that opens nothing still has to be pressable, or the quickest taps go unheard.
const touch = () => {};

// A plucked string: two or three small, quick swings, then still.
const STRING = spring(0.12, 0.22);
const HEAD = 48; // room above the keys for their shadow and glow

function OneKey({ k, i, height, width, onPress, wait, slid, ref }: { k: Key; i: number; height: number; width: number; onPress?: (k: Key, i: number) => void; wait: number; /** Set while a finger slides across the row */ slid?: RefObject<boolean>; ref: Ref<Handle> }) {
  const still = useReducedMotion();
  const rise = useSharedValue(still ? k.size : k.size * 0.6);
  const first = useRef(true);
  const press = useSharedValue(0);
  const lit = useSharedValue(0);
  const sway = useSharedValue(0);
  const breath = useSharedValue(0);
  const slot = useRef<HostInstance>(null);
  const track = k.track ?? 'keys';
  const sung = track === 'western' || track === 'indian';
  useEffect(() => { rise.value = still ? k.size : first.current ? withDelay(wait + i * 24, withSpring(k.size, MOVE)) : withSpring(k.size, MOVE); first.current = false; }, [k.size, still, i, rise, wait]);
  const hit = () => {
    if (!still) {
      if (track === 'guitar') sway.value = withSequence(withTiming(-Math.min(5, width * 0.08), { duration: 30 }), withSpring(0, STRING));
      else if (sung) breath.value = withSequence(withTiming(1, { duration: 260, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 640, easing: Easing.inOut(Easing.quad) }));
      else press.value = withSequence(withTiming(1, { duration: 55 }), withSpring(0, RELEASE));
    }
    lit.value = withSequence(withTiming(1, { duration: sung ? 260 : 50 }), withTiming(0, { duration: sung ? 700 : 420 }));
    playNote(i, track);
  };
  // What opens next grows out of this key.
  const from = useRef<{ x: number; y: number; at: number }>(undefined);
  const open = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    // Screen readers open a key without touching it, so an old touch must not count.
    const f = from.current && Date.now() - from.current.at < 4000 ? from.current : undefined;
    from.current = undefined;
    // A finger that slid along the keys was playing, and one that wandered off changed its mind.
    if (f && (slid?.current || Math.hypot(pageX - f.x, pageY - f.y) > 24)) return;
    grow();
  };
  const grow = () => slot.current?.measureInWindow((x, y, w, h) => {
    growFrom({ x, y: y + h * (1 - k.size), width: w, height: h * k.size });
    onPress?.(k, i);
  });
  useImperativeHandle(ref, () => ({ hit }));
  // The bar is taller than its slot and slides, so its rounded end never stretches.
  const body = useAnimatedStyle(() => ({ transform: [{ translateX: sway.value }, { translateY: height * (1 - rise.value) + press.value * 8 - breath.value * 9 }] }));
  const glow = useAnimatedStyle(() => ({ opacity: lit.value * 0.95, transform: [{ translateY: height * (1 - rise.value) }, { scale: 0.7 + lit.value * 0.5 }] }));
  const halo = useAnimatedStyle(() => ({ transform: [{ translateY: height * (1 - rise.value) }] }));
  const g = width * 3.4;
  // The standing light has to die away inside the room above the keys, or its edge shows.
  const h = Math.min(g, 2 * (HEAD + width * 0.6));
  return (
    <View ref={slot} collapsable={false} style={{ width, height }}>
      {/* Light only: it spreads over the neighbouring keys, so it must never take their touches. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {k.lit && <Animated.Image source={GLOW} tintColor={k.color} style={[{ position: 'absolute', opacity: 0.6, width: h, height: h, left: (width - h) / 2, top: -h / 2 + width * 0.6 }, halo]} />}
        <Animated.Image source={GLOW} tintColor={k.color === C.black || k.color === C.white ? C.white : k.color} style={[{ position: 'absolute', width: g, height: g, left: (width - g) / 2, top: -g / 2 + width * 0.4 }, glow]} />
      </View>
      <Animated.View style={[{ width, height: height + width, borderRadius: width * BAR_ROUND, backgroundColor: k.color, ...SHADOW.key }, body]}>
        <LinearGradient colors={face(k.color)} locations={[0, 0.34, 1]} style={[StyleSheet.absoluteFill, { borderRadius: width * BAR_ROUND }]} />
        <Pressable
          accessibilityRole={onPress ? 'button' : 'image'}
          accessibilityLabel={k.hint ?? k.label ?? 'Piano key'}
          onPressIn={(e) => { if (slid) slid.current = false; from.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, at: Date.now() }; hit(); }}
          onPress={onPress ? open : touch}
          style={{ height: Math.max(44, height * k.size), alignItems: 'center', paddingTop: Math.min(18, width * 0.3) }}
        >
          {!!k.label && <T v="item" color={k.labelColor ?? C.black} maxFontSizeMultiplier={1.1} style={{ fontFamily: FONT.bold }}>{k.label}</T>}
        </Pressable>
      </Animated.View>
    </View>
  );
}

/** The logo's bars, standing on the bottom edge of whatever holds them. Tap one, or slide across them all. */
export function Keys({ keys, height, width, gap = 0.46, onPress, wait = 40, edge = 24 }: { keys: Key[]; height: number; width: number; /** gap as a share of bar width, as in the logo */ gap?: number; onPress?: (k: Key, i: number) => void; wait?: number; edge?: number }) {
  const w = width / (keys.length + gap * (keys.length - 1));
  useNotes(keys.map((k, i) => ({ kind: k.track ?? 'keys', i })));
  const all = useRef<(Handle | null)[]>([]);
  const last = useRef(-1);
  const slid = useRef(false);
  const slide = useMemo(() => Gesture.Pan().runOnJS(true).activeOffsetX([-10, 10]).failOffsetY([-14, 14])
    .onStart((e) => { slid.current = true; last.current = Math.floor((e.x - edge) / (w * (1 + gap))); })
    .onUpdate((e) => {
      const i = Math.floor((e.x - edge) / (w * (1 + gap)));
      if (i !== last.current) { last.current = i; all.current[i]?.hit(); }
    }), [w, gap, edge]);
  return (
    <GestureDetector gesture={slide}>
      <View style={{ marginTop: -HEAD, marginHorizontal: -edge, paddingTop: HEAD, paddingHorizontal: edge, width: width + edge * 2, height: height + HEAD, marginBottom: -1, overflow: 'hidden', flexDirection: 'row', gap: w * gap }} pointerEvents="box-none">
        {keys.map((k, i) => <OneKey key={i} ref={(h) => { all.current[i] = h; }} k={k} i={i} height={height} width={w} onPress={onPress} wait={wait} slid={slid} />)}
      </View>
    </GestureDetector>
  );
}

function Step({ on, color, height }: { on: boolean; color: string; height: number }) {
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => { v.value = withSpring(on ? 1 : 0, QUICK); }, [on, v]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.36 + 0.64 * v.value }] }));
  return <Animated.View style={[{ flex: 1, maxWidth: 14, height, transformOrigin: 'bottom', borderRadius: 5, backgroundColor: on ? color : C.line }, style]} />;
}
/** Progress as a run of small bars: done ones stand tall. */
export function Steps({ total, done, color, height = 34, width = '100%' }: { total: number; done: number; color: string; height?: number; width?: DimensionValue }) {
  return (
    <View accessible accessibilityLabel={`${done} of ${total} done`} style={{ flexDirection: 'row', alignItems: 'flex-end', height, width, gap: total > 14 ? 3 : 6 }}>
      {Array.from({ length: total }, (_, i) => <Step key={i} on={i < done} color={color} height={height} />)}
    </View>
  );
}
