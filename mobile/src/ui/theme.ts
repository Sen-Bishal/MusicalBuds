import { Platform, type ViewStyle } from 'react-native';
import type { Track } from '../data/types';

// The four colours and black come from "colour palette.pdf". Black reads on all four (4.7:1 or better), white does not.
const FIXED = { black: '#000000', white: '#FFFFFF', purple: '#7E6DAD', teal: '#1DABB6', red: '#E24A52', amber: '#FAB211' };
const DAY = {
  ink: '#000000', paper: '#FFFFFF', soft: '#5A5A66', line: '#E8E8ED', wash: '#F4F4F7',
  /** Quiet surfaces: fields, pills, quiet buttons */ fill: 'rgba(0,0,0,0.05)',
  /** Small glass buttons and white buttons on a stage */ glass: 'rgba(255,255,255,0.42)', rim: 'rgba(255,255,255,0.5)', raised: '#FFFFFF',
  off: '#EDEDF2', hint: '#8A8A96', error: '#B3232C',
};
const EVENING: typeof DAY = {
  ink: '#F6F4F9', paper: '#0D0C11', soft: '#ABA8B5', line: '#27252E', wash: '#1D1B23',
  fill: 'rgba(255,255,255,0.09)', glass: 'rgba(255,255,255,0.12)', rim: 'rgba(255,255,255,0.14)', raised: '#302D39',
  off: '#24222B', hint: '#85828F', error: '#FF9298',
};
/** Colours of the look that is on. Read them while rendering, never at the top of a file. */
export const C = { ...FIXED, ...DAY };
let evening = false;
export const isEvening = () => evening;
/** The root sets this before anything draws; screens redraw because the store changes with it. */
export function setLook(on: boolean) {
  if (on === evening) return;
  evening = on;
  Object.assign(C, on ? EVENING : DAY);
}
/** The page colour, see-through. */
export const veil = (alpha: number) => (evening ? `rgba(13,12,17,${alpha})` : `rgba(255,255,255,${alpha})`);

export const TRACK: Record<Track, { name: string; color: string }> = {
  indian: { name: 'Indian vocals', color: C.purple },
  western: { name: 'Western vocals', color: C.red },
  guitar: { name: 'Guitar', color: C.amber },
  keys: { name: 'Keyboard', color: C.teal },
};
/** For the middle of a sentence: "guitar", but "Indian vocals". */
export const inText = (t: Track) => TRACK[t].name.replace(/^(Guitar|Keyboard)$/, (x) => x.toLowerCase());
export const TRACKS = Object.keys(TRACK) as Track[];

export const GUTTER = 24;
/** Corner radius of a bar in the logo, as a share of its width. */
export const BAR_ROUND = 0.37;
export const FONT = {
  light: 'Lexend_300Light',
  regular: 'Lexend_400Regular',
  medium: 'Lexend_500Medium',
  bold: 'Lexend_600SemiBold',
} as const;

// Android draws its own kind of shadow far faster than it can blur one for us.
const shadow = (css: string, elevation: number): ViewStyle => (Platform.OS === 'android' ? { elevation } : { boxShadow: css });
export const SHADOW = {
  key: shadow('0px 16px 30px rgba(0,0,0,0.26)', 10),
  float: shadow('0px 12px 32px rgba(20,16,40,0.16), 0px 2px 6px rgba(20,16,40,0.08)', 12),
  button: shadow('0px 10px 22px rgba(0,0,0,0.2)', 6),
  small: shadow('0px 6px 16px rgba(0,0,0,0.16)', 4),
  sheet: shadow('0px -10px 60px rgba(0,0,0,0.26)', 24),
};

const channels = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** One colour blended into another (0 to 1). */
export const mix = (from: string, to: string, by: number) => {
  const b = channels(to);
  return `#${channels(from).map((v, i) => Math.round(v + (b[i] - v) * by).toString(16).padStart(2, '0')).join('')}`;
};
export const lift = (hex: string, by: number) => mix(hex, C.white, by);
/** The quiet version of a colour, for tiles that matter less. */
export const pale = (hex: string) => (evening ? mix(C.paper, hex, 0.3) : lift(hex, 0.82));
/** How light falls on a key: a lit top edge, then the true colour. */
export const face = (hex: string): [string, string, string] =>
  hex === C.black ? ['#232328', '#08080A', '#000000'] : hex === C.white ? ['#FFFFFF', '#F8F8FB', '#FFFFFF'] : [lift(hex, 0.13), hex, hex];

/** A class that has been marked: black by day, softly lit in its own colour in the evening. */
export const marked = (color: string) => (evening ? { color, labelColor: C.black, lit: true } : { color: C.black, labelColor: C.white });
/** A class still to come. On white pages it takes a pale shade of its instrument's colour. */
export const ahead = (onPage?: string) => (evening ? { color: C.raised, labelColor: C.ink } : { color: onPage ? lift(onPage, 0.62) : C.white, labelColor: C.black });

export type Tone = Track | 'paper' | 'all';
export const TONE: Record<Tone, string> = { indian: C.purple, western: C.red, guitar: C.amber, keys: C.teal, paper: C.white, all: C.white };
