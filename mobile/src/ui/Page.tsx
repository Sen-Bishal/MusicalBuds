import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, type ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Focus } from './focus';
import { IconButton, T } from './kit';
import { useGrow } from './grow';
import { Light } from './Light';
import { column, GlassTop } from './Screen';
import { C, GUTTER, isEvening, veil, type Tone } from './theme';

type PageProps = { title?: string; short?: string; back?: boolean; close?: boolean; children: ReactNode; footer?: ReactNode; /** Sits beside the back button */ top?: ReactNode; tone?: Tone; on?: string; onBack?: () => void };

/** A page you open: glass back button, a title that settles into the header, actions pinned below. */
export function Page({ grow, ...p }: PageProps & { /** Lies over the screen it came from, growing out of the key that was pressed */ grow?: boolean }) {
  return grow ? <Over {...p} /> : <Plain {...p} />;
}
function Over(p: PageProps) {
  const router = useRouter();
  const gone = useCallback(() => (router.canGoBack() ? router.back() : router.replace('/')), [router]);
  const g = useGrow(gone);
  const dim = useAnimatedStyle(() => ({ opacity: g.p.value * 0.3 }));
  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }, dim]} />
      <Animated.View {...g.layer} onLayout={g.onLayout} style={[{ flex: 1, borderRadius: g.moving ? 40 : 0, overflow: 'hidden' }, g.panel]}><Plain {...p} onBack={p.onBack ?? g.leave} /></Animated.View>
    </View>
  );
}
function Plain({ title, short, back, close, children, footer, top, tone, on, onBack }: PageProps) {
  const inset = useSafeAreaInsets();
  const router = useRouter();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { y.value = e.contentOffset.y; });
  const leave = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  const bar = back || close || top;
  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StatusBar style={isEvening() ? 'light' : 'dark'} />
        {tone && <Light tone={tone} />}
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: inset.top + (bar ? 66 : 20), paddingBottom: footer ? 36 : inset.bottom + 48 }}>
            <View style={column}>
              <Focus on={on}>{!!title && <T v="title" style={{ marginTop: 8, marginBottom: 20 }}>{title}</T>}</Focus>
              {children}
            </View>
          </Animated.ScrollView>
          {footer && (
            <View>
              {!tone && <LinearGradient pointerEvents="none" colors={[veil(0), veil(1)]} style={{ position: 'absolute', left: 0, right: 0, top: -30, height: 30 }} />}
              <View style={[column, { paddingTop: 10, paddingBottom: Math.max(inset.bottom, 16) + 4, gap: 10, maxWidth: 560, backgroundColor: tone ? undefined : C.paper }]}>{footer}</View>
            </View>
          )}
        </KeyboardAvoidingView>
      <GlassTop
        y={y}
        from={30}
        titleFrom={30}
        title={top ? undefined : short ?? title}
        left={bar && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: GUTTER - 8 }}>
            {(back || close || onBack) && <IconButton name={close ? 'close' : 'back'} label={close ? 'Close' : 'Back'} onPress={leave} />}
            {top}
          </View>
        )}
      />
    </View>
  );
}
