/**
 * One group on the settings screen: a section header and its content on a
 * surface card.
 */
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useStyles } from './useStyles';

import { Text } from '@/shared/ui';

type Props = { title: string; children: ReactNode };

export function SettingsSection({ title, children }: Props) {
  const { styles } = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}
