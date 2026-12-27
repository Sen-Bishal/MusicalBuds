import { useRouter, type Href } from 'expo-router';

/** Leave whatever is open and land on a first screen, with nothing behind it. */
export function useHome() {
  const router = useRouter();
  return (to: Href = '/') => {
    if (router.canDismiss()) router.dismissAll();
    router.replace(to);
  };
}
