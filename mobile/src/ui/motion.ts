import { Easing } from 'react-native-reanimated';

/**
 * All movement in the app, after Apple's guidelines: it answers at once, settles without bouncing, can be interrupted,
 * and only shows what the person just changed. Springs are named the way Apple names them: how quickly they respond
 * (seconds) and how damped they are (1 comes to rest without passing its mark).
 */
export const spring = (response: number, damping = 1) => ({ mass: 1, stiffness: ((2 * Math.PI) / response) ** 2, damping: (4 * Math.PI * damping) / response });
/** Small things under a finger: buttons, ticks, the key in the tab bar. */
export const QUICK = spring(0.28);
/** Things that travel: a sheet, a key becoming a page, bars changing height. */
export const MOVE = spring(0.4);
/** A key let go: the one place with a trace of life left in it. */
export const RELEASE = spring(0.3, 0.8);
/** The curve of Apple's own sheets, for leaving. */
export const LEAVE = { duration: 300, easing: Easing.bezier(0.32, 0.72, 0, 1) };
export const FADE = { duration: 180, easing: Easing.out(Easing.quad) };
