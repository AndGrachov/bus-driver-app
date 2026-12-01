/**
 * Settings: composes the settings view with the actions other features own —
 * signing out (auth), the simulated dispatcher (dispatcher-changes) and
 * resetting the demo data (store).
 */
import { router } from 'expo-router';

import { selectSession, signedOut } from '@/features/auth';
import { useDispatcherSimulation } from '@/features/dispatcher-changes';
import { SettingsView, useConfirmedAction, useThemeModeSetting } from '@/features/settings';
import { resetAppData, useAppDispatch, useAppSelector } from '@/store';
import { APP_NAME, APP_VERSION } from '@/shared/config/app';
import { Routes } from '@/shared/config/routes';
import { successFeedback } from '@/shared/lib/haptics';
import { IconButton, IconName, Screen } from '@/shared/ui';

/** Back to the list even when the screen was opened directly (no history). */
const goBack = () => (router.canGoBack() ? router.back() : router.replace(Routes.home));

export default function SettingsRoute() {
  const dispatch = useAppDispatch();
  const session = useAppSelector(selectSession);
  const theme = useThemeModeSetting();
  const simulation = useDispatcherSimulation();
  const signOut = useConfirmedAction(() => dispatch(signedOut()));
  const reset = useConfirmedAction(() => {
    dispatch(resetAppData());
    successFeedback();
  });

  return (
    <Screen padded={false}>
      <SettingsView
        backAction={
          <IconButton icon={IconName.chevronLeft} accessibilityLabel="Back" onPress={goBack} />
        }
        driver={session ? { name: session.driverName, id: session.driverId } : null}
        signOut={signOut}
        theme={theme}
        dispatcher={{
          progress: simulation.progress,
          canSend: simulation.canSend,
          onSend: simulation.send,
        }}
        reset={reset}
        versionLabel={`${APP_NAME} ${APP_VERSION}`}
      />
    </Screen>
  );
}
