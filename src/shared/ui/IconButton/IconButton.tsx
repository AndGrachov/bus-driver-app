/**
 * Square icon-only button at the minimum touch size. The label is required:
 * it is the only thing a screen reader can announce.
 */
import { Pressable } from 'react-native';

import { Icon, type IconNameValue } from '../Icon/Icon';

import { useStyles } from './useStyles';

type Props = { icon: IconNameValue; accessibilityLabel: string; onPress: () => void };

export function IconButton({ icon, accessibilityLabel, onPress }: Props) {
  const { styles, colors } = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name={icon} color={colors.text} />
    </Pressable>
  );
}
