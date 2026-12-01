/**
 * Assignment details for the job in the URL, with what dispatch changed, its
 * status button, "Running late" before the pickup and the driver's history,
 * or a "no longer on your schedule" state when that job is gone.
 */
import { router, useLocalSearchParams } from 'expo-router';

import { AssignmentDetails, AssignmentMissing, useAssignmentDetails } from '@/features/assignments';
import { DelayNotice, DelaySheet, useDelayReport } from '@/features/delays';
import { ChangeBanner, useDispatcherChange } from '@/features/dispatcher-changes';
import {
  StatusHistory,
  StatusOverlays,
  useStatusControl,
  useStatusHistory,
  useStatusLookup,
} from '@/features/status';
import { Routes } from '@/shared/config/routes';
import { Button, ButtonVariant, IconButton, IconName, Screen } from '@/shared/ui';

/** Back to the list even when the screen was opened directly (no history). */
const goBack = () => (router.canGoBack() ? router.back() : router.replace(Routes.home));

/**
 * "Back to my assignments" from a job that is gone: straight to the list,
 * even when the previous screen is another job's details.
 */
const backToList = () => router.dismissTo(Routes.home);

export default function AssignmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const details = useAssignmentDetails(id, useStatusLookup());
  const control = useStatusControl(details?.assignment ?? null);
  const history = useStatusHistory(id);
  const change = useDispatcherChange(id);
  const delay = useDelayReport(details?.assignment ?? null, details?.status ?? null);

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
            <>
              {delay.notice ? <DelayNotice text={delay.notice} /> : null}
              {control.action ? (
                <Button label={control.action.label} onPress={control.action.onPress} />
              ) : null}
              {delay.onReport ? (
                <Button
                  label="Running late"
                  variant={ButtonVariant.secondary}
                  onPress={delay.onReport}
                />
              ) : null}
            </>
          }
          footer={<StatusHistory rows={history} />}
          overlay={<StatusOverlays undo={control.undo} confirm={control.confirm} />}
        />
      ) : (
        <AssignmentMissing onBack={backToList} />
      )}
      <DelaySheet sheet={delay.sheet} />
    </Screen>
  );
}
