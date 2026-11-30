/**
 * What dispatch changed on this job, at the top of the details screen: each
 * field with the old value struck through and the new one in bold, and a
 * "Got it" button that clears the flag. It stays until the driver confirms,
 * so a change can't be missed by scrolling past it.
 */
import { Text, View } from 'react-native';

import {
  CHANGE_TITLE,
  ChangeKind,
  fieldChangeAccessibilityLabel,
  type PendingChange,
} from '../../lib/changes';

import { useStyles } from './useStyles';

import { Button, ButtonVariant } from '@/shared/ui';

type Props = { change: PendingChange; onAcknowledge: () => void };

export function ChangeBanner({ change, onAcknowledge }: Props) {
  const { styles } = useStyles();

  return (
    <View style={styles.banner}>
      <Text style={styles.title} accessibilityRole="header">
        {CHANGE_TITLE[change.kind]}
      </Text>

      {change.kind === ChangeKind.added ? (
        <Text style={styles.body}>
          It was added to your schedule. Check the times and the route below.
        </Text>
      ) : null}

      {change.changes.map((field) => (
        <View
          key={field.key}
          style={styles.change}
          accessible
          accessibilityLabel={fieldChangeAccessibilityLabel(field)}
        >
          <Text style={styles.label}>{field.label}</Text>
          <Text style={styles.before}>{field.before}</Text>
          <Text style={styles.after}>{field.after}</Text>
        </View>
      ))}

      <Button
        label="Got it"
        variant={ButtonVariant.secondary}
        accessibilityHint="Marks this change as seen"
        onPress={onAcknowledge}
      />
    </View>
  );
}
