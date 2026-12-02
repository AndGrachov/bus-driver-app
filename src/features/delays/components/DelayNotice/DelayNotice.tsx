/**
 * One line confirming what dispatch was told, so the driver doesn't wonder
 * whether the report went through. Announced to screen readers when it
 * appears.
 */
import { View } from 'react-native';

import { useStyles } from './useStyles';

import { Text } from '@/shared/ui';

type Props = { text: string };

export function DelayNotice({ text }: Props) {
  const { styles } = useStyles();
  return (
    <View style={styles.notice} accessibilityLiveRegion="polite" aria-live="polite">
      <View style={styles.dot} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}
