import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { QUICK } from './motion';
import { tap } from './sound';

const AP = Animated.createAnimatedComponent(Pressable);
/** Buttons give a little under the finger. Wide rows dim instead: shrinking a line of text
 * makes its letters shimmer. They wait a moment first, so a finger that only scrolls does not set them flashing. */
export function Press({ children, style, depth = 0.03, quiet, onPress, onPressIn, onPressOut, ...p }: Omit<PressableProps, 'style' | 'children'> & { children?: ReactNode; style?: StyleProp<ViewStyle>; depth?: number; quiet?: boolean }) {
  const down = useSharedValue(0);
  const row = depth <= 0.02;
  const give = useAnimatedStyle(() => (row ? { opacity: 1 - down.value * 0.4 } : { transform: [{ scale: 1 - down.value * depth }] }));
  return (
    <AP
      {...p}
      onPressIn={(e) => { down.value = row ? withDelay(60, withTiming(1, { duration: 60 })) : withTiming(1, { duration: 70 }); onPressIn?.(e); }}
      onPressOut={(e) => { down.value = withSpring(0, QUICK); onPressOut?.(e); }}
      onPress={(e) => { if (!quiet) tap(); onPress?.(e); }}
      style={[style, give]}
    >
      {children}
    </AP>
  );
}
