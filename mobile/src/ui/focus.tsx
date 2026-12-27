import { BlurView } from 'expo-blur';
import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { FADE } from './motion';
import { isEvening, veil } from './theme';

/**
 * Frosted glass for bars that content scrolls under. iPhone does this in hardware for next to nothing.
 * Android would redraw the whole screen and blur it again on every frame, so there it is a milky pane.
 * `amount` brings it in and out. A blur cannot be faded by its opacity on iPhone (it switches off until fully opaque), so there its strength
 * is turned up instead, for the short moment a header needs. Nothing larger than a bar may do that.
 */
const Blur = Animated.createAnimatedComponent(BlurView);
export function Glass({ intensity = 50, amount, style }: { intensity?: number; amount?: SharedValue<number>; style?: StyleProp<ViewStyle> }) {
  const strength = useAnimatedProps(() => ({ intensity: intensity * (amount ? amount.value : 1) }));
  const fade = useAnimatedStyle(() => ({ opacity: amount ? amount.value : 1 }));
  if (Platform.OS === 'ios') return amount ? <Blur animatedProps={strength} tint={isEvening() ? 'dark' : 'light'} style={style} /> : <BlurView intensity={intensity} tint={isEvening() ? 'dark' : 'light'} style={style} />;
  if (Platform.OS === 'android') return <Animated.View style={[style, { backgroundColor: veil(0.95) }, fade]} />;
  return <Animated.View style={[style, fade]}><BlurView intensity={intensity} tint={isEvening() ? 'dark' : 'light'} style={{ flex: 1 }} /></Animated.View>;
}

/** When `on` changes, the new content fades in where the old one stood. Opening a screen is not a change, so nothing moves then. */
export function Focus({ on, children, style }: { on?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  const seen = useSharedValue(1);
  const was = useRef(on);
  useEffect(() => {
    if (was.current === on) return;
    was.current = on;
    if (still) return;
    seen.value = 0.15;
    seen.value = withTiming(1, FADE);
  }, [on, seen, still]);
  const fade = useAnimatedStyle(() => ({ opacity: seen.value }));
  return <Animated.View style={[style, fade]}>{children}</Animated.View>;
}
