import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useSchool } from '../../data/store';
import { KeyTabs } from '../../ui/KeyTabs';
import { C } from '../../ui/theme';

export default function AdminTabs() {
  const s = useSchool();
  if (s.me?.role !== 'admin') return <Redirect href="/" />;
  const waiting = s.requests.filter((r) => r.status === 'pending').length + s.registrations.filter((r) => r.status === 'waiting').length;
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(p) => <KeyTabs {...p} color={C.purple} />}>
      <Tabs.Screen name="index" options={{ title: 'Inbox', tabBarBadge: waiting || undefined }} />
      <Tabs.Screen name="school" options={{ title: 'School' }} />
      <Tabs.Screen name="fees" options={{ title: 'Fees' }} />
      <Tabs.Screen name="pay" options={{ title: 'Pay' }} />
    </Tabs>
  );
}
