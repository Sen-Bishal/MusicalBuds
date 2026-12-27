import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { Focus, Glass } from './focus';
import { Icon, IconButton, T } from './kit';
import { TAB_SPACE } from './KeyTabs';
import { Light } from './Light';
import { FADE } from './motion';
import { Press } from './Press';
import { C, FONT, GUTTER, isEvening, lift, TONE, veil, type Tone } from './theme';

/** Content column: phone width, centred on tablets. */
export const useColumn = () => Math.min(useWindowDimensions().width, 560) - GUTTER * 2;
/** Large titles: as big as asked, unless the longest word would not fit on its line. */
export const fitted = (text: string, size: number, width: number) => {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  const fontSize = Math.floor(Math.min(size, width / (longest * 0.6)));
  return { fontSize, lineHeight: Math.round(fontSize * 1.08) };
};
export const column = { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: GUTTER } as const;

/** Frosts over as soon as the page slides under it, and takes over the title once that has gone. Never rests half way. */
export function GlassTop({ y, from, titleFrom, title, left }: { y: SharedValue<number>; from: number; titleFrom: number; title?: string; left?: ReactNode }) {
  const inset = useSafeAreaInsets();
  const amount = useSharedValue(0);
  const named = useSharedValue(0);
  useAnimatedReaction(() => y.value > from, (on, was) => { if (on !== was) amount.value = withTiming(on ? 1 : 0, FADE); });
  useAnimatedReaction(() => y.value > titleFrom, (on, was) => { if (on !== was) named.value = withTiming(on ? 1 : 0, FADE); });
  const show = useAnimatedStyle(() => ({ opacity: amount.value }));
  const rise = useAnimatedStyle(() => ({ opacity: named.value, transform: [{ translateY: (1 - named.value) * 8 }] }));
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: inset.top + 54 }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}><Glass intensity={60} amount={amount} style={StyleSheet.absoluteFill} /></View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, show]}>
        <View style={{ flex: 1, backgroundColor: veil(0.55) }} />
        <View style={{ height: 1, backgroundColor: C.fill }} />
      </Animated.View>
      <View pointerEvents="box-none" style={{ marginTop: inset.top, height: 54, justifyContent: 'center' }}>
        {!!title && <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 64, right: 64 }, rise]}><T v="item" center numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ fontFamily: FONT.bold }}>{title}</T></Animated.View>}
        {left}
      </View>
    </View>
  );
}

/**
 * A tab screen. `stage` stands in a field of light that runs off the top and sides of the phone;
 * whatever stands on its bottom edge meets the white page below.
 */
export function Screen({ tone, wash, stage, base, children, short, on, onEnd }: { tone?: Tone; /** White screens: the colour that glows faintly at the top */ wash?: string; stage?: ReactNode; /** Stands on the bottom edge of the stage */ base?: ReactNode; children?: ReactNode; /** Title once the stage has scrolled away */ short?: string; /** When this changes the stage refocuses */ on?: string; /** The page is nearly at its end, and there is more to draw */ onEnd?: () => void }) {
  const inset = useSafeAreaInsets();
  const y = useSharedValue(0);
  const seen = useSharedValue(0); // how tall the page was when it last asked for more
  useEffect(() => { seen.value = 0; }, [onEnd, seen]);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.value = e.contentOffset.y;
    if (!onEnd || seen.value === e.contentSize.height || e.contentOffset.y + e.layoutMeasurement.height * 2.5 < e.contentSize.height) return;
    seen.value = e.contentSize.height;
    scheduleOnRN(onEnd);
  }, [onEnd]);
  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StatusBar style={isEvening() ? 'light' : 'dark'} />
        <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: TAB_SPACE + inset.bottom }}>
          <View style={{ paddingTop: inset.top + 10 }}>
            <View style={{ position: 'absolute', top: -420, left: 0, right: 0, bottom: 0, paddingTop: 0 }}>
              {tone && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 440, backgroundColor: isEvening() ? C.paper : lift(TONE[tone], 0.5) }} />}
              {/* On white pages the colour runs on under the content and dies away there, so it has no edge. */}
              <View style={{ position: 'absolute', top: 420, left: 0, right: 0, bottom: tone ? 0 : -220 }}><Light tone={tone ?? 'paper'} wash={tone ? undefined : wash} /></View>
            </View>
            <View style={column}><Focus on={on}>{stage}</Focus>{base}</View>
          </View>
          <View style={[column, { backgroundColor: tone ? C.paper : undefined }]}>{children}</View>
        </Animated.ScrollView>
      <GlassTop y={y} from={46} titleFrom={46} title={short} />
    </View>
  );
}

/** Top line of every tab: what you are looking at on the left, your account on the right. */
export function TopLine({ children }: { children?: ReactNode }) {
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>{children}</View>
      <IconButton name="person" label="Your account" onPress={() => router.push('/me')} />
    </View>
  );
}

export function Names({ items, value, onChange }: { items: { id: string; label: string }[]; value?: string; onChange: (id: string) => void }) {
  if (items.length === 1) return <T v="heading">{items[0].label}</T>;
  return (
    <View style={{ flexDirection: 'row', gap: 18 }} accessibilityRole="tablist">
      {items.map((x) => (
        <Press key={x.id} depth={0.06} accessibilityRole="tab" accessibilityState={{ selected: x.id === value }} hitSlop={12} onPress={() => onChange(x.id)}>
          <T v="heading" style={x.id === value ? undefined : { fontFamily: FONT.regular, opacity: 0.66 }}>{x.label}</T>
        </Press>
      ))}
    </View>
  );
}

export function MonthSwitch({ label, onBack, onNext }: { label: string; onBack?: () => void; onNext?: () => void }) {
  const Arrow = ({ go, name, text }: { go?: () => void; name: 'back' | 'next'; text: string }) => (
    <Press depth={0.12} accessibilityRole="button" accessibilityLabel={text} accessibilityState={{ disabled: !go }} disabled={!go} hitSlop={4} onPress={go} style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: C.fill, alignItems: 'center', justifyContent: 'center', opacity: go ? 1 : 0.35 }}>
      <Icon name={name} size={20} />
    </Press>
  );
  // "September" has to fit beside the arrows on the smallest phones.
  const small = useWindowDimensions().width < 375;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <T v="title" numberOfLines={1} adjustsFontSizeToFit style={{ flex: 1, fontSize: small ? 28 : 38, lineHeight: 44, letterSpacing: small ? -1 : -1.5 }}>{label}</T>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Arrow go={onBack} name="back" text="Previous month" />
        <Arrow go={onNext} name="next" text="Next month" />
      </View>
    </View>
  );
}
