import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGrow } from './grow';
import { QUICK } from './motion';
import { T } from './kit';
import { column } from './Screen';
import { C, isEvening, SHADOW, veil } from './theme';

/** A short task over the screen you came from. That screen stays in place and dims. Drag down to leave. */
export function Sheet({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  const inset = useSafeAreaInsets();
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const small = height < 640;
  const drag = useSharedValue(0);
  const gone = useCallback(() => (router.canGoBack() ? router.back() : router.replace('/')), [router]);
  const { p: up, leave, shut, moving, onLayout, panel, layer } = useGrow(gone, drag);
  const pull = Gesture.Pan()
    .onUpdate((e) => { drag.value = e.translationY > 0 ? e.translationY : e.translationY / 9; })
    .onEnd((e) => {
      if (drag.value > 130 || e.velocityY > 900) shut();
      else drag.value = withSpring(0, QUICK);
    });
  const dim = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, up.value) * (1 - drag.value / 700)) }));
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <StatusBar style={isEvening() ? 'light' : 'dark'} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: isEvening() ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.38)' }, dim]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={leave} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" onLayout={onLayout} style={{ justifyContent: 'flex-end', maxHeight: (height - inset.top) * (small ? 0.95 : 0.88) }}>
        <Animated.View {...layer} accessibilityViewIsModal style={[{ backgroundColor: C.paper, borderTopLeftRadius: 36, borderTopRightRadius: 36, borderBottomLeftRadius: moving ? 36 : 0, borderBottomRightRadius: moving ? 36 : 0, ...SHADOW.sheet, maxHeight: '100%', width: '100%', maxWidth: 600, alignSelf: 'center' }, panel]}>
          {/* Keeps the sheet's foot covered while it is pulled up */}
          {!moving && <View style={{ position: 'absolute', left: 0, right: 0, bottom: -90, height: 91, backgroundColor: C.paper }} />}
          <GestureDetector gesture={pull}>
            <View style={[column, { paddingTop: 12, paddingBottom: 14 }]}>
              <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: small ? 12 : 20 }} />
              <T v="title" style={width < 375 ? { fontSize: 26, lineHeight: 32 } : undefined}>{title}</T>
            </View>
          </GestureDetector>
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[column, { paddingBottom: footer ? 28 : inset.bottom + 32 }]}>{children}</ScrollView>
          {footer && (
            <View>
              <LinearGradient pointerEvents="none" colors={[veil(0), veil(1)]} style={{ position: 'absolute', left: 0, right: 0, top: -28, height: 28 }} />
              <View style={[column, { paddingTop: 6, paddingBottom: Math.max(inset.bottom, 16) + 4, gap: 10 }]}>{footer}</View>
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
