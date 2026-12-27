import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useSchool } from '../../data/store';
import { KeyTabs } from '../../ui/KeyTabs';
import { useTeaching } from '../../ui/teaching';
import { C } from '../../ui/theme';

export default function TeacherTabs() {
  const role = useSchool((s) => s.me?.role);
  const { toLog, drafts } = useTeaching();
  if (role !== 'teacher') return <Redirect href="/" />;
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(p) => <KeyTabs {...p} color={C.teal} />}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarBadge: toLog.length || undefined }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice' }} />
      <Tabs.Screen name="reports" options={{ title: 'Reports', tabBarBadge: drafts.length || undefined }} />
      <Tabs.Screen name="month" options={{ title: 'Month' }} />
    </Tabs>
  );
}
