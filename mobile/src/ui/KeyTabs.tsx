import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from './focus';
import { T } from './kit';
import { QUICK } from './motion';
import { Press } from './Press';
import { C, FONT, isEvening, SHADOW, veil } from './theme';

export const TAB_SPACE = 112;
const H = 66;
const PAD = 6;

/** A pane of glass with one key in it. It slides to the tab you choose. */
export function KeyTabs({ state, descriptors, emitter, navigateToTab, color }: BottomTabBarProps & { color: string }) {
  const inset = useSafeAreaInsets();
  const still = useReducedMotion();
  const [w, setW] = useState(0);
  const each = Math.max(0, w - PAD * 2) / state.routes.length;
  const at = useSharedValue(state.index);
  const step = useSharedValue(0);
  useEffect(() => { step.value = each; }, [each, step]);
  useEffect(() => { at.value = still ? state.index : withSpring(state.index, QUICK); }, [state.index, still, at]);
  const key = useAnimatedStyle(() => ({ transform: [{ translateX: PAD + at.value * step.value }] }));
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <LinearGradient pointerEvents="none" colors={[veil(0), veil(0.7)]} style={[StyleSheet.absoluteFill, { top: 10 }]} />
      <View style={{ marginHorizontal: 16, marginBottom: Math.max(inset.bottom - 6, 14), maxWidth: 528, width: '92%', alignSelf: 'center', height: H, borderRadius: 25, backgroundColor: Platform.OS === 'android' ? C.raised : undefined, ...SHADOW.float }}>
        <Glass intensity={48} style={[StyleSheet.absoluteFill, { borderRadius: 25, overflow: 'hidden' }]} />
        {/* Milk in the glass: keeps the labels clear when something black passes underneath. */}
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 25, backgroundColor: isEvening() ? 'rgba(48,45,57,0.72)' : veil(0.6) }]} />
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 25, borderWidth: 1, borderColor: isEvening() ? C.rim : 'rgba(255,255,255,0.75)' }]} />
        <View accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width || w)} style={{ flex: 1, flexDirection: 'row', paddingHorizontal: PAD, borderRadius: 25, overflow: 'hidden' }}>
          <Animated.View style={[{ position: 'absolute', left: 0, width: each, top: PAD, bottom: PAD, borderRadius: 20, overflow: 'hidden', backgroundColor: color }, key]}>
            <LinearGradient colors={['rgba(255,255,255,0.16)', 'rgba(255,255,255,0)']} locations={[0, 0.55]} style={StyleSheet.absoluteFill} />
          </Animated.View>
          {state.routes.map((r, i) => {
            const o = descriptors[r.key].options;
            const on = state.index === i;
            const label = o.title ?? r.name;
            return (
              <Press
                key={r.key}
                depth={0.06}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={o.tabBarBadge ? `${label}, ${o.tabBarBadge} waiting` : label}
                onPress={() => {
                  const e = emitter.emit({ type: 'tabPress', target: r.key, canPreventDefault: true });
                  if (!on && !e.defaultPrevented) navigateToTab(r.key);
                }}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
              >
                <T v="small" color={on ? C.black : C.ink} maxFontSizeMultiplier={1.1} style={{ fontFamily: on ? FONT.bold : FONT.medium, opacity: on ? 1 : 0.68 }}>{label}</T>
                {!!o.tabBarBadge && (
                  <View style={{ position: 'absolute', top: 6, left: '50%', marginLeft: 19, minWidth: 20, height: 20, borderRadius: 7.5, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                    <T v="small" color={C.paper} maxFontSizeMultiplier={1} style={{ fontSize: 11, lineHeight: 14, fontFamily: FONT.bold }}>{o.tabBarBadge}</T>
                  </View>
                )}
              </Press>
            );
          })}
        </View>
      </View>
    </View>
  );
}
