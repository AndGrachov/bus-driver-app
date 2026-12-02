/**
 * Stack of the signed-in part of the app. Also keeps the screen on while a
 * job is on the road, whichever screen is open.
 */
import { Stack } from 'expo-router';

import { useKeepAwakeOnTheRoad } from '@/features/status';
import { useTheme } from '@/shared/theme/ThemeProvider';

export default function AppLayout() {
  const { colors } = useTheme();
  useKeepAwakeOnTheRoad();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
