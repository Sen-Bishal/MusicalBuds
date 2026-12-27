import { useNavigation, useRoute } from 'expo-router';
import { useCallback, useRef, useSyncExternalStore } from 'react';
import { useSchool, type State } from '../data/store';

/**
 * The whole store, for screens. A tab that is out of sight keeps what it last showed and catches up when it is opened,
 * so one tap never redraws every tab. A change of look still reaches them all.
 */
export function useLive(): State {
  const nav = useNavigation();
  const { key } = useRoute();
  const kept = useRef<State>(undefined);
  const subscribe = useCallback((changed: () => void) => {
    const a = useSchool.subscribe(changed);
    const b = nav.addListener('focus' as never, changed as never) as () => void;
    return () => { a(); b(); };
  }, [nav]);
  const read = useCallback(() => {
    const s = useSchool.getState();
    const tabs = nav.getState() as { type?: string; index: number; routes: { key: string }[] } | undefined;
    const hidden = tabs?.type === 'tab' && tabs.routes[tabs.index].key !== key;
    if (!kept.current || !hidden || kept.current.evening !== s.evening || kept.current.me !== s.me) kept.current = s;
    return kept.current;
  }, [nav, key]);
  return useSyncExternalStore(subscribe, read, read);
}
