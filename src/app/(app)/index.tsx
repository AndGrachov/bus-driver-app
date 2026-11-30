/**
 * Home: the driver's "My assignments" list.
 */
import { router } from 'expo-router';

import { AssignmentList, useAssignmentList } from '@/features/assignments';
import { Routes } from '@/shared/config/routes';
import { IconButton, IconName, Screen } from '@/shared/ui';

export default function HomeRoute() {
  const list = useAssignmentList();
  return (
    <Screen padded={false}>
      <AssignmentList
        {...list}
        onOpen={(id) => router.push(Routes.assignment(id))}
        headerAction={
          <IconButton
            icon={IconName.menu}
            accessibilityLabel="Settings"
            onPress={() => router.push(Routes.settings)}
          />
        }
      />
    </Screen>
  );
}
