import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, type LayoutChangeEvent } from 'react-native';
import { interpolate, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';
import { LEAVE, MOVE } from './motion';

export type Origin = { x: number; y: number; width: number; height: number };
let next: { from: Origin; at: number } | undefined;
/** A key was pressed: whatever opens next grows out of it. */
export const growFrom = (from: Origin) => { next = { from, at: Date.now() }; };
const taken = () => {
  const n = next && Date.now() - next.at < 1200 ? next.from : undefined;
  next = undefined;
  return n;
};

/**
 * Opening and closing for anything that lies over a screen. Pressed from a key, the page itself zooms out of that key
 * and back into it, as apps do on an iPhone's home screen; otherwise it rises from the bottom edge.
 * One layer moves, scales evenly and fades. Nothing is laid out, recoloured or reshaped on the way.
 */
export function useGrow(onGone: () => void, drag?: SharedValue<number>) {
  const still = useReducedMotion();
  const [from] = useState(() => (still ? undefined : taken()));
  const [moving, setMoving] = useState(true);
  const p = useSharedValue(0);
  const box = useSharedValue({ x: 0, y: 0, width: 0, height: 0 });
  const begun = useRef(false);
  // Starts once the page is in place and drawn, so its first frames are not lost to building it.
  const onLayout = (e: LayoutChangeEvent) => {
    const { x, y, width, height: h } = e.nativeEvent.layout;
    box.value = { x, y, width, height: h };
    if (begun.current) return;
    begun.current = true;
    requestAnimationFrame(() => { p.value = still ? withTiming(1, { duration: 150 }) : withSpring(1, MOVE); });
  };
  useAnimatedReaction(() => p.value < 0.998, (now, was) => { if (was !== null && now !== was) scheduleOnRN(setMoving, now); });
  // Runs where the finger is followed, so a sheet that is let go never waits for the rest of the app.
  const shut = useCallback(() => {
    'worklet';
    p.value = withTiming(0, still ? { duration: 150 } : LEAVE, (done) => { if (done) scheduleOnRN(onGone); });
  }, [onGone, p, still]);
  const leave = useCallback(() => scheduleOnUI(shut), [shut]);
  useEffect(() => {
    const b = BackHandler.addEventListener('hardwareBackPress', () => { leave(); return true; });
    return () => b.remove();
  }, [leave]);
  const panel = useAnimatedStyle(() => {
    const d = drag?.value ?? 0;
    if (!box.value.width) return { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] };
    if (still) return { opacity: p.value, transform: [{ translateX: 0 }, { translateY: d }, { scale: 1 }] };
    if (!from) return { opacity: 1, transform: [{ translateX: 0 }, { translateY: (1 - p.value) * (box.value.height + 60) + d }, { scale: 1 }] };
    const b = box.value;
    const small = Math.sqrt((from.width / b.width) * (from.height / b.height));
    const away = 1 - p.value;
    return {
      opacity: interpolate(p.value, [0, 0.28], [0, 1], 'clamp'),
      transform: [
        { translateX: (from.x + from.width / 2 - (b.x + b.width / 2)) * away },
        { translateY: (from.y + from.height / 2 - (b.y + b.height / 2)) * away + d },
        { scale: small + (1 - small) * p.value },
      ],
    };
  });
  // While it moves, Android keeps the page as one finished picture instead of drawing every line of it again.
  return { p, leave, shut, moving: moving && !!from, onLayout, panel, layer: { renderToHardwareTextureAndroid: moving, needsOffscreenAlphaCompositing: moving } };
}
