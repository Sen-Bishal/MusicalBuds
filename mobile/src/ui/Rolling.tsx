import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { T } from './kit';
import { MOVE } from './motion';

/** An amount. When it changes, the new one slides up into its place. */
export function Rolling({ text, size = 58 }: { text: string; size?: number }) {
  const still = useReducedMotion();
  const line = Math.round(size * 1.12);
  const p = useSharedValue(1);
  const was = useRef(text);
  useEffect(() => {
    if (was.current === text) return;
    was.current = text;
    if (still) return;
    p.value = 0;
    p.value = withSpring(1, MOVE);
  }, [text, p, still]);
  const slide = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value * 1.6), transform: [{ translateY: (1 - p.value) * line * 0.3 }] }));
  return (
    <View style={{ height: line }}>
      <Animated.View style={slide}><T v="display" maxFontSizeMultiplier={1} style={{ fontSize: size, lineHeight: line, letterSpacing: -size * 0.03 }}>{text}</T></Animated.View>
    </View>
  );
}
