/**
 * The route as a vertical timeline: a filled dot for the pickup, rings for the
 * stops on the way, a square for the drop-off. Shapes, not only colours, tell
 * the ends apart. Stops after midnight carry a small "+1" beside the time,
 * so the place names stay in one column.
 */
import { View } from 'react-native';

import { type ItineraryItem, StopKind, stopAccessibilityLabel } from '../../lib/details';

import { useStyles } from './useStyles';

import { Text } from '@/shared/ui';

type Props = { items: readonly ItineraryItem[] };

export function Itinerary({ items }: Props) {
  const { styles } = useStyles();
  return (
    <View>
      {items.map((item) => (
        <View
          key={item.key}
          style={styles.stop}
          accessible
          accessibilityLabel={stopAccessibilityLabel(item)}
        >
          <View style={styles.rail}>
            <View
              style={[
                styles.marker,
                item.kind === StopKind.first && styles.markerFirst,
                item.kind === StopKind.last && styles.markerLast,
              ]}
            />
            {item.kind === StopKind.last ? null : <View style={styles.line} />}
          </View>
          <View style={styles.timeColumn}>
            <Text style={styles.time}>{item.time}</Text>
            {item.dayMark ? <Text style={styles.dayMark}>{item.dayMark}</Text> : null}
          </View>
          <Text style={styles.place}>{item.place}</Text>
        </View>
      ))}
    </View>
  );
}
