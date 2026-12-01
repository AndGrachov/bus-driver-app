/**
 * The settings screen: who is signed in, the theme, and the demo controls
 * (send the next dispatcher update, reset the demo data). Presentational:
 * every value and handler comes from the route, which owns the features
 * these actions belong to.
 */
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';

import type { ConfirmedAction } from '../../hooks/useConfirmedAction';
import type { ThemeModeSetting } from '../../hooks/useThemeModeSetting';
import { SettingsSection } from '../SettingsSection/SettingsSection';
import { ThemeModePicker } from '../ThemeModePicker/ThemeModePicker';

import { useStyles } from './useStyles';

import { Button, ButtonVariant, ConfirmSheet } from '@/shared/ui';

type Props = {
  backAction: ReactNode;
  driver: { name: string; id: string } | null;
  /** Asks first: a mis-tap mid-shift must not drop the driver out of the app. */
  signOut: ConfirmedAction;
  theme: ThemeModeSetting;
  dispatcher: { progress: string; canSend: boolean; onSend: () => void };
  reset: ConfirmedAction;
  /** "Driver 1.0.0". */
  versionLabel: string;
};

export function SettingsView({
  backAction,
  driver,
  signOut,
  theme,
  dispatcher,
  reset,
  versionLabel,
}: Props) {
  const { styles } = useStyles();

  return (
    <>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          {backAction}
          <Text style={styles.title} accessibilityRole="header">
            Settings
          </Text>
        </View>

        <SettingsSection title="Driver">
          {driver ? (
            <View style={styles.driver} accessible>
              <Text style={styles.driverName}>{driver.name}</Text>
              <Text style={styles.meta}>Driver ID {driver.id}</Text>
            </View>
          ) : null}
          <Button label="Sign out" variant={ButtonVariant.secondary} onPress={signOut.ask} />
        </SettingsSection>

        <SettingsSection title="Theme">
          <ThemeModePicker mode={theme.mode} onChange={theme.onChange} />
          <Text style={styles.meta}>{theme.hint}</Text>
        </SettingsSection>

        <SettingsSection title="Demo">
          <Text style={styles.body}>
            Stand-ins for what a server would do: send the next change from dispatch, or put
            everything back to the start.
          </Text>
          <View style={styles.control}>
            <Button
              label={dispatcher.canSend ? 'Send dispatcher update' : 'All updates sent'}
              variant={ButtonVariant.secondary}
              disabled={!dispatcher.canSend}
              onPress={dispatcher.onSend}
            />
            <Text style={styles.meta}>{dispatcher.progress}</Text>
          </View>
          <Button label="Reset demo data" variant={ButtonVariant.secondary} onPress={reset.ask} />
        </SettingsSection>

        <Text style={styles.version}>{versionLabel}</Text>
      </ScrollView>

      <ConfirmSheet
        visible={signOut.visible}
        title="Sign out?"
        body="Your statuses and confirmed changes stay on this phone for when you sign back in."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        onConfirm={signOut.confirm}
        onCancel={signOut.cancel}
      />
      <ConfirmSheet
        visible={reset.visible}
        title="Reset demo data?"
        body="Statuses, dispatcher updates and confirmed changes go back to the start. You stay signed in."
        confirmLabel="Reset data"
        cancelLabel="Keep data"
        onConfirm={reset.confirm}
        onCancel={reset.cancel}
      />
    </>
  );
}
