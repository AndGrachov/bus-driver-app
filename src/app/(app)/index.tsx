/**
 * Home: the driver's "My assignments" list, with the status button for the
 * next-up job so the most common step is one tap from launch, and pills on
 * jobs dispatch changed since the driver last looked.
 */
import { router } from 'expo-router';

import { AssignmentList, useAssignmentList } from '@/features/assignments';
import { useChangeBadges } from '@/features/dispatcher-changes';
import { StatusOverlays, useStatusControl, useStatusLookup } from '@/features/status';
import { Routes } from '@/shared/config/routes';
import { Button, IconButton, IconName, Screen } from '@/shared/ui';

export default function HomeRoute() {
  const list = useAssignmentList(useStatusLookup(), useChangeBadges());
  const control = useStatusControl(list.nextUp?.assignment ?? null);

  return (
    <Screen padded={false}>
      <AssignmentList
        {...list}
        onOpen={(id) => router.push(Routes.assignment(id))}
        nextUpAction={
          control.action ? (
            <Button label={control.action.label} onPress={control.action.onPress} />
          ) : null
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
    </Screen>
  );
}
