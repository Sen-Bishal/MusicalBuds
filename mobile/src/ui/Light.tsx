import { useNavigation } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { C, isEvening, type Tone } from './theme';

// The logo's keys standing far behind the page, out of focus. Baked by .scripts/bake-light.py: one still picture
// per field, because live blur and moving layers cost a phone every frame.
const FIELD = {
  guitar: require('../../assets/light/guitar.jpg'),
  keys: require('../../assets/light/keys.jpg'),
  western: require('../../assets/light/western.jpg'),
  indian: require('../../assets/light/indian.jpg'),
  all: require('../../assets/light/all.jpg'),
} as const;
const LOW = {
  guitar: require('../../assets/light/guitar-evening.jpg'),
  keys: require('../../assets/light/keys-evening.jpg'),
  western: require('../../assets/light/western-evening.jpg'),
  indian: require('../../assets/light/indian-evening.jpg'),
  all: require('../../assets/light/all-evening.jpg'),
} as const;
const WASH = require('../../assets/light/wash.png');
export const GLOW = require('../../assets/light/glow.png');

type Lit = { n: number; tone: Tone; wash?: string; low: boolean };
// A fade between colours moves nothing, so it stays for people who asked for less motion.
// Fades by its own value rather than an entrance: an entrance can play again whenever a hidden screen comes back.
function Field({ f, fade }: { f: Lit; fade: boolean }) {
  const seen = useSharedValue(fade ? 0 : 1);
  useEffect(() => { seen.value = withTiming(1, { duration: 240, reduceMotion: ReduceMotion.Never }); }, [seen]);
  const style = useAnimatedStyle(() => ({ opacity: seen.value }));
  return (
    // Only a white page paints a ground: a picture that is still loading must let the old one show through.
    <Animated.View style={[StyleSheet.absoluteFill, f.tone === 'paper' && { backgroundColor: C.paper }, style]}>
      {f.tone !== 'paper' && <Image source={(f.low ? LOW : FIELD)[f.tone]} resizeMode="stretch" fadeDuration={0} style={{ width: '100%', height: '100%' }} />}
      {f.tone === 'paper' && f.wash && <Image source={WASH} tintColor={f.wash} resizeMode="stretch" fadeDuration={0} style={{ width: '100%', height: '100%' }} />}
    </Animated.View>
  );
}

/** Changing `tone` dissolves one field into the next. */
export function Light({ tone, wash, day }: { tone: Tone; /** On white pages: one track's colour, faint, dissolving into the page */ wash?: string; /** Keeps its daylight colours in the evening */ day?: boolean }) {
  const nav = useNavigation();
  // A tab that was out of sight catches up as it opens. That is not a change anyone made, so it happens without a fade.
  const settled = useRef(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const soon = () => { clearTimeout(t); t = setTimeout(() => { settled.current = true; }, 350); };
    const a = nav.addListener('focus' as never, soon as never) as () => void;
    const b = nav.addListener('blur' as never, (() => { clearTimeout(t); settled.current = false; }) as never) as () => void;
    if (nav.isFocused()) soon();
    return () => { a(); b(); clearTimeout(t); };
  }, [nav]);
  const low = isEvening() && !day;
  // The old field stays put underneath while the new one fades in over it, so the light never dips to white between them.
  const [fields, setFields] = useState<Lit[]>([{ n: 0, tone, wash, low }]);
  const top = fields[fields.length - 1];
  if (top.tone !== tone || top.wash !== wash || top.low !== low) setFields(settled.current ? [top, { n: top.n + 1, tone, wash, low }] : [{ n: top.n, tone, wash, low }]);
  useEffect(() => {
    if (fields.length < 2) return;
    const t = setTimeout(() => setFields((f) => f.slice(-1)), 400);
    return () => clearTimeout(t);
  }, [fields]);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: C.paper }]}>
      {fields.map((f) => <Field key={f.n} f={f} fade={f.n > 0} />)}
    </View>
  );
}
