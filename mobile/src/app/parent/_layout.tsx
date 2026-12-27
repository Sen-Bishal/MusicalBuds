import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useChild } from '../../ui/child';
import { KeyTabs } from '../../ui/KeyTabs';
import { C } from '../../ui/theme';

export default function ParentTabs() {
  const { s, t } = useChild();
  if (s.me?.role !== 'parent') return <Redirect href="/" />;
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(p) => <KeyTabs {...p} color={t?.color ?? C.teal} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="classes" options={{ title: 'Classes' }} />
      <Tabs.Screen name="learn" options={{ title: 'Practice' }} />
      <Tabs.Screen name="fees" options={{ title: 'Fees' }} />
    </Tabs>
  );
}
