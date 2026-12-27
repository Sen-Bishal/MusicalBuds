// One weight at a time: the package's front door would bring all nine along.
import { Lexend_300Light } from '@expo-google-fonts/lexend/300Light';
import { Lexend_400Regular } from '@expo-google-fonts/lexend/400Regular';
import { Lexend_500Medium } from '@expo-google-fonts/lexend/500Medium';
import { Lexend_600SemiBold } from '@expo-google-fonts/lexend/600SemiBold';
import { useFonts } from '@expo-google-fonts/lexend/useFonts';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { isDark } from '../data/dates';
import { useSchool } from '../data/store';
import { forRecording } from '../ui/sound';
import { C, setLook } from '../ui/theme';

const SHEET = { presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } } as const;
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Root() {
  const [ready, failed] = useFonts({ Lexend_300Light, Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold });
  useEffect(() => { if (ready || failed) SplashScreen.hideAsync().catch(() => {}); }, [ready, failed]);
  const { evening, look, setEvening } = useSchool(useShallow((s) => ({ evening: s.evening, look: s.look, setEvening: s.setEvening })));
  setLook(evening);
  useEffect(() => { forRecording(false); }, []);
  // Screens are redrawn, not rebuilt, so nobody loses what they were typing at sunset.
  useEffect(() => {
    const check = () => setEvening(look === 'auto' ? isDark() : look === 'evening');
    check();
    const t = setInterval(check, 60_000);
    return () => clearInterval(t);
  }, [look, setEvening]);
  if (!ready && !failed) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.paper }, animation: Platform.OS === 'android' ? 'ios_from_right' : 'default' }}>
          <Stack.Screen name="parent" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="teacher" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="admin" options={{ animation: 'fade', gestureEnabled: false }} />
          {/* Sheets draw their own motion. */}
          <Stack.Screen name="pay/[id]" options={SHEET} />
          <Stack.Screen name="move/[id]" options={SHEET} />
          <Stack.Screen name="class/[id]" options={SHEET} />
          <Stack.Screen name="log/[id]" options={SHEET} />
          <Stack.Screen name="pay-teacher/[id]" options={SHEET} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
