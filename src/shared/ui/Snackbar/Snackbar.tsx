/**
 * Short-lived message pinned to the bottom of the screen with one action
 * (typically "Undo"). Inverted colours so it reads over any content. The
 * caller owns the timing; this only renders. Announced to screen readers as
 * a live region.
 */
import { Pressable, View } from 'react-native';

import { Text } from '../Text/Text';

import { useStyles } from './useStyles';

type Props = { message: string; actionLabel: string; onAction: () => void };

export function Snackbar({ message, actionLabel, onAction }: Props) {
  const { styles } = useStyles();
  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.bar} accessibilityLiveRegion="polite" aria-live="polite">
        <Text style={styles.message}>{message}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}
