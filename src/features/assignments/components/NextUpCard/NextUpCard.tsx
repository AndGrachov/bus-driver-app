/**
 * The one job the driver should focus on: a yellow band with how soon it
 * starts, the start time big enough to read from the seat, where to go, and
 * the bus, passengers and client underneath. The screen's only yellow region.
 */
import { Text, View } from 'react-native';

import type { NextUp } from '../../hooks/useAssignmentList';
import { endClockLabel, shortPlace } from '../../lib/presentation';
import { StatusProgress } from '../StatusProgress/StatusProgress';

import { useStyles } from './useStyles';

import { clockTimeOf } from '@/shared/lib/time';
import { TextLines } from '@/shared/theme/typography';

type Props = { nextUp: NextUp };

export function NextUpCard({ nextUp }: Props) {
  const { styles } = useStyles();
  const { assignment, status, label } = nextUp;
  const { start, end, bus, passengers, client } = assignment;

  return (
    <View style={styles.card}>
      <View style={styles.band}>
        <Text style={styles.bandLabel} accessibilityRole="header">
          {label}
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.head}>
          <Text style={styles.heroTime} accessibilityLabel={`Starts at ${clockTimeOf(start.time)}`}>
            {clockTimeOf(start.time)}
          </Text>
          <Text style={styles.place} numberOfLines={TextLines.double}>
            {start.place}
          </Text>
          <Text style={styles.destination} numberOfLines={TextLines.double}>
            to {shortPlace(end.place)}, until {endClockLabel(assignment)}
          </Text>
        </View>

        <View style={styles.facts}>
          <Fact label="Bus" value={bus.plate} mono />
          <Fact label="Passengers" value={`${passengers} of ${bus.seats}`} />
          <Fact label="Client" value={client} />
        </View>

        <StatusProgress status={status} />
      </View>
    </View>
  );
}

type FactProps = { label: string; value: string; mono?: boolean };

function Fact({ label, value, mono = false }: FactProps) {
  const { styles } = useStyles();
  return (
    <View style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={mono ? styles.factMono : styles.factValue} numberOfLines={TextLines.single}>
        {value}
      </Text>
    </View>
  );
}
