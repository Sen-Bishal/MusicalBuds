import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import type { Track } from '../data/types';

// Recorded instruments; see assets/sounds/CREDITS.md. Each row sounds right however you slide across it.
const NOTES: Record<Track, number[]> = {
  keys: [require('../../assets/sounds/keys0.wav'), require('../../assets/sounds/keys1.wav'), require('../../assets/sounds/keys2.wav'), require('../../assets/sounds/keys3.wav'), require('../../assets/sounds/keys4.wav'), require('../../assets/sounds/keys5.wav')],
  guitar: [require('../../assets/sounds/guitar0.wav'), require('../../assets/sounds/guitar1.wav'), require('../../assets/sounds/guitar2.wav'), require('../../assets/sounds/guitar3.wav'), require('../../assets/sounds/guitar4.wav'), require('../../assets/sounds/guitar5.wav')],
  western: [require('../../assets/sounds/western0.wav'), require('../../assets/sounds/western1.wav'), require('../../assets/sounds/western2.wav'), require('../../assets/sounds/western3.wav'), require('../../assets/sounds/western4.wav'), require('../../assets/sounds/western5.wav')],
  indian: [require('../../assets/sounds/indian0.wav'), require('../../assets/sounds/indian1.wav'), require('../../assets/sounds/indian2.wav'), require('../../assets/sounds/indian3.wav'), require('../../assets/sounds/indian4.wav'), require('../../assets/sounds/indian5.wav')],
};
const NOTE_MS = 1600;
/** Notes kept loaded. Two instruments' worth; the longest unused make way. */
const KEEP = 12;
export const RECORDINGS = {
  ode: { file: require('../../assets/sounds/ode.m4a'), seconds: 14 },
  'ode-keys': { file: require('../../assets/sounds/ode-keys.m4a'), seconds: 14 },
  scale: { file: require('../../assets/sounds/scale.m4a'), seconds: 10 },
  sargam: { file: require('../../assets/sounds/sargam.m4a'), seconds: 10 },
};

/** Keys stay quiet on silent and play over other music; a recording does the opposite. */
export const forRecording = (on: boolean) => {
  // Mixing also spares Android a round of asking for the speaker before every note.
  setAudioModeAsync({ playsInSilentMode: on, interruptionMode: on ? 'doNotMix' : 'mixWithOthers' }).catch(() => {});
};

export function tap() {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
}
export function success() {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export type Note = { kind: Track; i: number };
type Voice = { player: AudioPlayer; /** Rewound and waiting: starting it is the only thing left to do */ ready: boolean; timer?: ReturnType<typeof setTimeout> };
// In order of use, oldest first.
const voices = new Map<string, Voice>();
const nameOf = ({ kind, i }: Note) => `${kind}${i % NOTES[kind].length}`;
function load(n: Note): Voice {
  const name = nameOf(n);
  // Downloaded once, then played from the phone. It has no progress bar, so it need not report its position.
  const v = voices.get(name) ?? { player: createAudioPlayer(NOTES[n.kind][n.i % NOTES[n.kind].length], { downloadFirst: true, updateInterval: 60_000 }), ready: true };
  voices.delete(name);
  voices.set(name, v);
  for (const [old, x] of voices) {
    if (voices.size <= KEEP) break;
    if (!x.ready) continue; // still sounding
    x.player.remove();
    voices.delete(old);
  }
  return v;
}
/** Loads the notes a screen is about to need, one at a time so it still opens smoothly. */
export function useNotes(notes: Note[]) {
  const list = [...new Set(notes.map(nameOf))].join(' ');
  useEffect(() => {
    const timers = list.split(' ').filter((n) => n && !voices.has(n)).map((n, k) => setTimeout(() => {
      try { load({ kind: n.slice(0, -1) as Track, i: Number(n.slice(-1)) }); } catch { /* sound is a bonus */ }
    }, 350 + k * 90));
    return () => timers.forEach(clearTimeout);
  }, [list]);
}
export function playNote(i: number, kind: Track = 'keys') {
  try {
    const v = load({ kind, i });
    if (!v.ready) v.player.seekTo(0).catch(() => {});
    v.player.play();
    v.ready = false;
    clearTimeout(v.timer);
    // Rewind after the note has died away, so the next touch does not wait for it.
    v.timer = setTimeout(() => {
      v.player.pause();
      v.player.seekTo(0).then(() => { v.ready = true; }, () => {});
    }, NOTE_MS + 80);
  } catch {
    // Sound is a bonus; never let it break a tap.
  }
  tap();
}
