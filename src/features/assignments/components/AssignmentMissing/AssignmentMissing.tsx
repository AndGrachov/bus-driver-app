/**
 * Shown when a details link points at a job that is no longer on the
 * schedule — dispatch removed it, or the schedule was reset. Says what
 * happened and offers the way back.
 */
import { Text, View } from 'react-native';

import { useStyles } from './useStyles';

import { Button } from '@/shared/ui';

type Props = { onBack: () => void };

export function AssignmentMissing({ onBack }: Props) {
  const { styles } = useStyles();
  return (
    <View style={styles.root}>
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          This job is no longer on your schedule
        </Text>
        <Text style={styles.body}>
          Dispatch may have removed or reassigned it. Your other assignments are on the list.
        </Text>
      </View>
      <Button label="Back to my assignments" onPress={onBack} />
    </View>
  );
}
