import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { QUICK } from './motion';
import { Press } from './Press';
import { C, face, FONT, isEvening, pale, SHADOW } from './theme';

const TYPE = {
  display: { fontFamily: FONT.bold, fontSize: 46, lineHeight: 50, letterSpacing: -2 },
  title: { fontFamily: FONT.bold, fontSize: 33, lineHeight: 39, letterSpacing: -1.3 },
  heading: { fontFamily: FONT.bold, fontSize: 20, lineHeight: 27, letterSpacing: -0.4 },
  item: { fontFamily: FONT.medium, fontSize: 17, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontFamily: FONT.regular, fontSize: 16, lineHeight: 25, letterSpacing: -0.1 },
  small: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export function T({ v = 'body', soft, color, center, style, ...p }: TextProps & { v?: keyof typeof TYPE; soft?: boolean; color?: string; center?: boolean }) {
  return (
    <Text
      maxFontSizeMultiplier={v === 'display' || v === 'title' ? 1.2 : 1.5}
      accessibilityRole={v === 'display' || v === 'title' || v === 'heading' ? 'header' : undefined}
      {...p}
      style={[TYPE[v], { color: color ?? (soft ? C.soft : C.ink) }, center && { textAlign: 'center' }, style]}
    />
  );
}

export const Gap = ({ h = 16 }: { h?: number }) => <View style={{ height: h }} />;

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  person: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c.6-3.4 3.4-5 7-5s6.4 1.6 7 5',
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8.5 6v12M15.5 6v12',
  note: 'M9 18V6l10-2v12M9 18a2.6 2.6 0 11-5.2 0A2.6 2.6 0 019 18zM19 16a2.6 2.6 0 11-5.2 0 2.6 2.6 0 015.2 0z',
  page: 'M7 4h7l4 4v12H7zM10.5 12.5h4M10.5 16h4',
  rupee: 'M7 5h10M7 9h10M7 5h3.5a4 4 0 010 8H7l7 6.5',
  clock: 'M12 7.5V12l3 2M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17z',
} as const;
export function Icon({ name, size = 24, color = C.ink, fill }: { name: keyof typeof ICONS; size?: number; color?: string; fill?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={ICONS[name]} stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill={fill ? color : 'none'} />
    </Svg>
  );
}

/** Round-cornered button of thin glass, for the top corners of a page. */
export function IconButton({ name, label, onPress }: { name: keyof typeof ICONS; label: string; onPress: () => void }) {
  return (
    <Press depth={0.1} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={onPress} style={s().iconBtn}>
      <Icon name={name} size={22} />
    </Press>
  );
}

type ButtonProps = { label: string; onPress: () => void; kind?: 'ink' | 'quiet' | 'paper'; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle> };
export function Button({ label, onPress, kind = 'ink', disabled, small, style }: ButtonProps) {
  const ink = kind === 'ink' && !disabled;
  const r = small ? 17 : 22;
  return (
    <Press
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s().btn, small && s().btnSmall, { borderRadius: r, backgroundColor: disabled ? C.off : ink ? C.ink : kind === 'paper' ? C.raised : C.fill }, !disabled && kind !== 'quiet' && (small ? SHADOW.small : SHADOW.button), style]}
    >
      {ink && <LinearGradient colors={isEvening() ? ['#FFFFFF', '#E9E6EE'] : ['#1E1E22', '#000000']} style={[StyleSheet.absoluteFill, { borderRadius: r }]} />}
      <T v={small ? 'small' : 'item'} color={disabled ? C.soft : ink ? C.paper : C.ink} center style={{ fontFamily: FONT.bold }}>{label}</T>
    </Press>
  );
}

/** One line of a list. Lines are separated by space and a hairline, never boxed. */
export function Row({ title, detail, value, valueColor, onPress, left, right, last }: { title: string; detail?: string; value?: string; valueColor?: string; onPress?: () => void; left?: ReactNode; right?: ReactNode; last?: boolean }) {
  const inner = (
    <>
      {left}
      <View style={{ flex: 1 }}>
        <T v="item">{title}</T>
        {!!detail && <T v="small" soft style={{ marginTop: 2 }}>{detail}</T>}
      </View>
      {!!value && <T v="item" color={valueColor} style={{ fontFamily: FONT.bold }}>{value}</T>}
      {right ?? (onPress && <Icon name="next" size={16} color={C.hint} />)}
    </>
  );
  return (
    <View>
      {onPress ? <Press depth={0.02} accessibilityRole="button" onPress={onPress} style={s().row}>{inner}</Press> : <View style={s().row}>{inner}</View>}
      {!last && <View style={[s().line, !!left && { marginLeft: 62 }]} />}
    </View>
  );
}

/** A small key with an icon or an initial on it: says what, or who, a line is about. */
export function Tile({ color, quiet, icon, text, mark }: { color: string; /** For lines that matter less */ quiet?: boolean; icon?: keyof typeof ICONS; /** Shows the first letter */ text?: string; /** Shown whole, such as a date */ mark?: string }) {
  const bg = quiet ? pale(color) : color;
  const ink = quiet ? C.ink : C.black;
  return (
    <View style={{ width: 48, height: 48, borderRadius: 17, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: bg }}>
      <LinearGradient colors={face(bg)} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />
      <View>{icon ? <Icon name={icon} size={22} color={ink} fill={icon === 'play'} /> : <T v={mark && mark.length > 2 ? 'small' : 'item'} color={ink} maxFontSizeMultiplier={1} style={{ fontFamily: FONT.bold }}>{mark ?? text?.trim()[0]}</T>}</View>
    </View>
  );
}

/** Colour dot in the shape of a logo bar: tells which instrument a line belongs to. */
export const Chip = ({ color, h = 34 }: { color: string; h?: number }) => <View style={{ width: 9, height: h, borderRadius: 4, backgroundColor: color }} />;

export function Field({ label, hint, error, ...p }: TextInputProps & { label: string; hint?: string; error?: string }) {
  const [on, setOn] = useState(false);
  return (
    <View style={{ marginBottom: 20 }}>
      <T v="small" style={{ fontFamily: FONT.medium, marginBottom: 8 }}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={C.hint}
        maxFontSizeMultiplier={1.4}
        {...p}
        onFocus={(e) => { setOn(true); p.onFocus?.(e); }}
        onBlur={(e) => { setOn(false); p.onBlur?.(e); }}
        style={[s().input, p.multiline && s().multi, { borderColor: error ? C.red : on ? C.ink : 'transparent' }, on && { backgroundColor: C.paper }, p.style]}
      />
      {!!(error || hint) && <T v="small" color={error ? C.error : C.soft} style={{ marginTop: 6 }}>{error || hint}</T>}
    </View>
  );
}

type Box = { x: number; y: number; width: number; height: number };
/** Pills with one key sliding between them. */
export function Pick<V extends string>({ options, value, onChange, color = C.ink }: { options: { id: V; label: string }[]; value?: V; onChange: (v: V) => void; color?: string }) {
  const still = useReducedMotion();
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const at = value ? boxes[value] : undefined;
  const placed = useSharedValue(0);
  const slide = useAnimatedStyle(() => {
    if (!at) return { opacity: 0 };
    const go = (v: number) => (still || !placed.value ? v : withSpring(v, QUICK));
    // Slides only; its size is set once, so nothing is laid out again while it moves.
    return { opacity: 1, transform: [{ translateX: go(at.x) }, { translateY: go(at.y) }] };
  });
  useEffect(() => { if (at) placed.value = withDelay(30, withTiming(1, { duration: 1 })); }, [at, placed]);
  return (
    <View style={s().picks} accessibilityRole="radiogroup">
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', borderRadius: 16, left: 0, top: 0, width: at?.width, height: at?.height, overflow: 'hidden', backgroundColor: color }, slide]}><LinearGradient colors={face(color)} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} /></Animated.View>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Press key={o.id} depth={0.05} accessibilityRole="radio" accessibilityState={{ checked: on }} onLayout={(e) => { const l = e.nativeEvent.layout; setBoxes((b) => ({ ...b, [o.id]: l })); }} onPress={() => onChange(o.id)} style={[s().pick, { backgroundColor: on ? 'transparent' : C.fill }]}>
            <T v="small" color={!on ? C.ink : color === C.ink ? C.paper : C.black} style={{ fontFamily: FONT.medium }}>{o.label}</T>
          </Press>
        );
      })}
    </View>
  );
}

export const Section = ({ children, top = 36 }: { children: string; top?: number }) => <T v="heading" style={{ marginTop: top, marginBottom: 6 }}>{children}</T>;

export const Empty = ({ title, detail }: { title: string; detail: string }) => (
  <View style={{ paddingVertical: 28 }}>
    <T v="item">{title}</T>
    <T v="small" soft style={{ marginTop: 4 }}>{detail}</T>
  </View>
);
const TICK = 20;
const APath = Animated.createAnimatedComponent(Path);
/** Tick box in the shape of a key. The tick is drawn as you choose it. */
export function Dot({ on, color, ink = C.black }: { on: boolean; color: string; ink?: string }) {
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => { v.value = on ? withSpring(1, QUICK) : withTiming(0, { duration: 140 }); }, [on, v]);
  const fill = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 1.4), transform: [{ scale: 0.5 + v.value * 0.5 }] }));
  const draw = useAnimatedProps(() => ({ strokeDashoffset: TICK * (1 - Math.min(1, v.value)) }));
  return (
    <View style={{ width: 32, height: 32, borderRadius: 12, borderWidth: 2, borderColor: on ? 'transparent' : C.hint, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', left: -2, right: -2, top: -2, bottom: -2, borderRadius: 12, backgroundColor: color }, fill]} />
      <View><Svg width={19} height={19} viewBox="0 0 24 24"><APath animatedProps={draw} d={ICONS.check} stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={`${TICK} ${TICK}`} opacity={on ? 1 : 0} /></Svg></View>
    </View>
  );
}

const make = () => StyleSheet.create({
  iconBtn: { width: 44, height: 44, borderRadius: 16, backgroundColor: C.glass, borderWidth: 1, borderColor: C.rim, alignItems: 'center', justifyContent: 'center' },
  btn: { minHeight: 60, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  btnSmall: { minHeight: 46, paddingHorizontal: 20, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, minHeight: 72 },
  line: { height: 1, backgroundColor: C.line },
  input: { fontFamily: FONT.regular, fontSize: 17, color: C.ink, backgroundColor: C.fill, borderRadius: 20, borderWidth: 2, minHeight: 60, paddingHorizontal: 18 },
  multi: { minHeight: 108, paddingTop: 16, paddingBottom: 16, textAlignVertical: 'top' },
  picks: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pick: { minHeight: 44, borderRadius: 16, paddingHorizontal: 18, justifyContent: 'center' },
});
let day: ReturnType<typeof make> | undefined;
let night: ReturnType<typeof make> | undefined;
const s = () => (isEvening() ? (night ??= make()) : (day ??= make()));
