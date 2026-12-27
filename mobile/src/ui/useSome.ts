import { useCallback, useState } from 'react';

const STEP = 16;
/** Long lists: draws the first lines, then more each time the page nears its end. Starts over when `key` changes. */
export function useSome<X>(list: X[], key = '') {
  const [at, set] = useState({ key, n: STEP });
  const n = at.key === key ? at.n : STEP;
  const more = useCallback(() => set((a) => ({ key, n: (a.key === key ? a.n : STEP) + STEP })), [key]);
  return { some: n < list.length ? list.slice(0, n) : list, more: n < list.length ? more : undefined };
}
