/**
 * Assignment details for the job in the URL, with what dispatch changed, its
 * status button and history, or a "no longer on your schedule" state when
 * that job is gone.
 */
import { router, useLocalSearchParams } from 'expo-router';

import { AssignmentDetails, AssignmentMissing, useAssignmentDetails } from '@/features/assignments';
import { ChangeBanner, useDispatcherChange } from '@/features/dispatcher-changes';
import {
  StatusHistory,
  StatusOverlays,
  useStatusControl,
  useStatusHistory,
  useStatusLookup,
} from '@/features/status';
import { Routes } from '@/shared/config/routes';
import { Button, IconButton, IconName, Screen } from '@/shared/ui';

/** Back to the list even when the screen was opened directly (no history). */
const goBack = () => (router.canGoBack() ? router.back() : router.replace(Routes.home));

export default function AssignmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const details = useAssignmentDetails(id, useStatusLookup());
  const control = useStatusControl(details?.assignment ?? null);
  const history = useStatusHistory(id);
  const change = useDispatcherChange(id);

  return (
    <Screen padded={false}>
      {details ? (
        <AssignmentDetails
          details={details}
          backAction={
            <IconButton
              icon={IconName.chevronLeft}
              accessibilityLabel="Back to my assignments"
              onPress={goBack}
            />
          }
          banner={
            change ? (
              <ChangeBanner change={change.change} onAcknowledge={change.onAcknowledge} />
            ) : null
          }
          primaryAction={
            control.action ? (
              <Button label={control.action.label} onPress={control.action.onPress} />
            ) : null
          }
          footer={<StatusHistory rows={history} />}
        />
      ) : (
        <AssignmentMissing onBack={goBack} />
      )}
      <StatusOverlays undo={control.undo} confirm={control.confirm} />
    </Screen>
  );
}
