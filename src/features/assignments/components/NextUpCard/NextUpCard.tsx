/**
 * The one job the driver should focus on: a yellow band with how soon it
 * starts, the start time big enough to read from the seat, where to go, and
 * the bus, passengers and client underneath. The screen's only yellow region.
 * The band and the job's facts open its details; a "Changed" pill on the band
 * flags an update from dispatch the driver hasn't seen yet.
 *
 * The status controls sit outside that pressable area on purpose: a button
 * nested in a pressable is merged into it on iOS, so VoiceOver would read the
 * card as one element and never reach "I'm on my way" on its own.
 */
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import type { NextUp } from '../../hooks/useAssignmentList';
import { endClockLabel, OPEN_DETAILS_HINT, shortPlace } from '../../lib/presentation';
import { StatusProgress } from '../StatusProgress/StatusProgress';

import { useStyles } from './useStyles';

import { clockTimeOf } from '@/shared/lib/time';
import { useNarrowText } from '@/shared/lib/useNarrowText';
import { TextLines } from '@/shared/theme/typography';
import { Pill, PillTone, Text } from '@/shared/ui';

type Props = {
  nextUp: NextUp;
  onPress: () => void;
  /** The driver's controls (status button, "Running late"), provided by the screen. */
  action?: ReactNode;
};

export function NextUpCard({ nextUp, onPress, action }: Props) {
  const { styles } = useStyles();
  // On a narrow screen or with large text the client gets its own line.
  const narrow = useNarrowText();
  const { assignment, status, label, badge } = nextUp;
  const { start, end, bus, passengers, client } = assignment;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint={OPEN_DETAILS_HINT}
        onPress={onPress}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <View style={styles.band}>
          <Text style={styles.bandLabel} accessibilityRole="header">
            {label}
          </Text>
          {badge ? <Pill label={badge} tone={PillTone.inverse} /> : null}
        </View>

        <View style={[styles.body, styles.bodyTop]}>
          <View style={styles.head}>
            <Text
              style={styles.heroTime}
              accessibilityLabel={`Starts at ${clockTimeOf(start.time)}`}
            >
              {clockTimeOf(start.time)}
            </Text>
            <Text style={styles.place} numberOfLines={TextLines.double}>
              {start.place}
            </Text>
            <Text style={styles.destination} numberOfLines={TextLines.double}>
              to {shortPlace(end.place)}, until {endClockLabel(assignment)}
            </Text>
          </View>

          <View style={[styles.facts, narrow && styles.factsWrapped]}>
            <Fact label="Bus" value={bus.plate} mono />
            <Fact label="Passengers" value={`${passengers} of ${bus.seats}`} />
            <Fact label="Client" value={client} fullWidth={narrow} />
          </View>
        </View>
      </Pressable>

      <View style={[styles.body, styles.bodyBottom]}>
        {/* Keyed by job: when the card moves on to the next job, its bar appears
            as it is instead of animating from the previous job's progress. */}
        <StatusProgress key={assignment.id} status={status} />
        {action}
      </View>
    </View>
  );
}

type FactProps = { label: string; value: string; mono?: boolean; fullWidth?: boolean };

function Fact({ label, value, mono = false, fullWidth = false }: FactProps) {
  const { styles } = useStyles();
  return (
    <View
      style={[styles.fact, fullWidth && styles.factFullWidth]}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text style={styles.factLabel} numberOfLines={TextLines.single}>
        {label}
      </Text>
      <Text style={mono ? styles.factMono : styles.factValue} numberOfLines={TextLines.single}>
        {value}
      </Text>
    </View>
  );
}
