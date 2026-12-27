import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, View } from 'react-native';
import { useSchool } from '../data/store';
import { T } from './kit';
import { BAR_ROUND, C, FONT, lift, TRACK } from './theme';

/**
 * A teacher, in the shape of the logo's bar. Any photo is drawn in shades of the teacher's own instrument colour,
 * so pictures taken on different days still look like one set. Until there is one, initials stand in.
 */
export function Portrait({ id, width = 48, alone }: { id: string; width?: number; /** Their name is not written beside it */ alone?: boolean }) {
  const t = useSchool((s) => s.teachers.find((x) => x.id === id));
  if (!t) return null;
  const track = t.tracks[0];
  const color = TRACK[track].color;
  return (
    <View accessible={!!alone} accessibilityRole={alone ? 'image' : undefined} accessibilityLabel={alone ? t.name : undefined} importantForAccessibility={alone ? 'yes' : 'no-hide-descendants'} accessibilityElementsHidden={!alone} aria-hidden={!alone} style={{ width, height: width * 1.3, borderRadius: width * BAR_ROUND, overflow: 'hidden', backgroundColor: color, isolation: 'isolate', alignItems: 'center', justifyContent: 'center' }}>
      {t.photo ? (
        <>
          <Image source={{ uri: t.photo }} resizeMode="cover" fadeDuration={0} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', mixBlendMode: 'luminosity' }]} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: 0.18 }]} />
        </>
      ) : (
        <>
          <LinearGradient colors={[lift(color, 0.42), color]} style={StyleSheet.absoluteFill} />
          <T maxFontSizeMultiplier={1} color={C.black} style={{ fontFamily: FONT.bold, fontSize: width * 0.36, lineHeight: width * 0.46, letterSpacing: -0.5 }}>{t.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</T>
        </>
      )}
      {/* Keeps its edge on a stage of the same colour */}
      <View style={[StyleSheet.absoluteFill, { borderRadius: width * BAR_ROUND, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)' }]} />
    </View>
  );
}
