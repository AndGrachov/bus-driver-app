/**
 * The log of what the driver reported and when, on the details screen. It is
 * the driver's own record if dispatch later asks "when did you arrive?".
 * Renders nothing until the first step.
 */
import { View } from 'react-native';

import type { HistoryRow } from '../../lib/machine';

import { useStyles } from './useStyles';

import { Text } from '@/shared/ui';

type Props = { rows: readonly HistoryRow[] };

export function StatusHistory({ rows }: Props) {
  const { styles } = useStyles();
  if (rows.length === 0) return null;

  return (
    <View style={styles.root}>
      <Text style={styles.title} accessibilityRole="header">
        Your updates
      </Text>
      {rows.map((row) => (
        <View key={row.key} style={styles.row} accessible accessibilityLabel={`${row.label} at ${row.time}`}>
          <Text style={styles.time}>{row.time}</Text>
          <Text style={styles.label}>{row.label}</Text>
        </View>
      ))}
    </View>
  );
}
