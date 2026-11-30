/**
 * Assignment details for the job in the URL, or a "no longer on your
 * schedule" state when that job is gone.
 */
import { router, useLocalSearchParams } from 'expo-router';

import { AssignmentDetails, AssignmentMissing, useAssignmentDetails } from '@/features/assignments';
import { Routes } from '@/shared/config/routes';
import { IconButton, IconName, Screen } from '@/shared/ui';

/** Back to the list even when the screen was opened directly (no history). */
const goBack = () => (router.canGoBack() ? router.back() : router.replace(Routes.home));

export default function AssignmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const details = useAssignmentDetails(id);

  return (
    <Screen padded={false}>
      {details ? (
        <AssignmentDetails
          details={details}
          backAction={
            <IconButton icon={IconName.chevronLeft} accessibilityLabel="Back to my assignments" onPress={goBack} />
          }
        />
      ) : (
        <AssignmentMissing onBack={goBack} />
      )}
    </Screen>
  );
}
