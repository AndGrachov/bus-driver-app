/**
 * Temporary settings screen: theme switch, sign-out and the demo control
 * that sends the next dispatcher update. The settings feature replaces it
 * with a proper screen.
 */
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { selectSession, signedOut } from '@/features/auth';
import { useDispatcherSimulation } from '@/features/dispatcher-changes';
import { selectThemeMode, themeModeChanged } from '@/features/settings';
import { useAppDispatch, useAppSelector } from '@/store';
import { type ThemeMode, ThemeModes } from '@/shared/theme/theme';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { spacing } from '@/shared/theme/tokens';
import { type } from '@/shared/theme/typography';
import { Routes } from '@/shared/config/routes';
import { Button, ButtonVariant, IconButton, IconName, Screen } from '@/shared/ui';

/** Back to the list even when the screen was opened directly (no history). */
const goBack = () => (router.canGoBack() ? router.back() : router.replace(Routes.home));

const MODE_ORDER: readonly ThemeMode[] = [ThemeModes.system, ThemeModes.light, ThemeModes.dark];

export default function SettingsRoute() {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const session = useAppSelector(selectSession);
  const mode = useAppSelector(selectThemeMode);
  const simulation = useDispatcherSimulation();
  const nextMode = MODE_ORDER[(MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length] ?? ThemeModes.system;

  return (
    <Screen>
      <View style={styles.content}>
        <IconButton icon={IconName.chevronLeft} accessibilityLabel="Back" onPress={goBack} />
        <Text style={[type.screenTitle, { color: colors.text }]}>Settings</Text>
        <Text style={[type.body, { color: colors.muted }]}>Signed in as {session?.driverName}</Text>
        <Text style={[type.body, { color: colors.muted }]}>Theme: {mode}</Text>
        <Text style={[type.body, { color: colors.muted }]}>{simulation.progress}</Text>
      </View>
      <View style={styles.actions}>
        <Button
          label="Send dispatcher update"
          variant={ButtonVariant.secondary}
          disabled={!simulation.canSend}
          onPress={simulation.send}
        />
        <Button label="Switch theme" onPress={() => dispatch(themeModeChanged(nextMode))} />
        <Button label="Sign out" variant={ButtonVariant.secondary} onPress={() => dispatch(signedOut())} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.md },
  actions: { gap: spacing.md },
});
