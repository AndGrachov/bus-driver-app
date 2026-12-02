/**
 * Home: the driver's "My assignments" list. The next-up card carries the
 * status button, so the most common step is one tap from launch, and before
 * the pickup a "Running late" button too. Jobs dispatch changed since the
 * driver last looked carry a pill.
 */
import { router } from 'expo-router';

import { AssignmentList, useAssignmentList } from '@/features/assignments';
import { DelayNotice, DelaySheet, useDelayReport } from '@/features/delays';
import { useChangeBadges } from '@/features/dispatcher-changes';
import { StatusOverlays, useStatusControl, useStatusLookup } from '@/features/status';
import { Routes } from '@/shared/config/routes';
import { Button, ButtonVariant, IconButton, IconName, Screen } from '@/shared/ui';

export default function HomeRoute() {
  const list = useAssignmentList(useStatusLookup(), useChangeBadges());
  const nextUp = list.nextUp;
  const control = useStatusControl(nextUp?.assignment ?? null);
  const delay = useDelayReport(nextUp?.assignment ?? null, nextUp?.status ?? null);

  return (
    <Screen padded={false}>
      <AssignmentList
        {...list}
        onOpen={(id) => router.push(Routes.assignment(id))}
        nextUpAction={
          <>
            {delay.notice ? <DelayNotice text={delay.notice} /> : null}
            {control.action ? (
              <Button label={control.action.label} onPress={control.action.onPress} />
            ) : null}
            {delay.onReport ? (
              <Button label="Running late" variant={ButtonVariant.secondary} onPress={delay.onReport} />
            ) : null}
          </>
        }
        headerAction={
          <IconButton
            icon={IconName.menu}
            accessibilityLabel="Settings"
            onPress={() => router.push(Routes.settings)}
          />
        }
      />
      <StatusOverlays undo={control.undo} confirm={control.confirm} />
      <DelaySheet sheet={delay.sheet} />
    </Screen>
  );
}
