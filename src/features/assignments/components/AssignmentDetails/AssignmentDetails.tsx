/**
 * Assignment details: who and when on top, pickup and drop-off side by side,
 * the bus and load, dispatcher notes, the full itinerary, and a fixed bottom
 * panel in the thumb zone with progress and the driver's actions.
 */
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';

import type { AssignmentDetailsModel } from '../../hooks/useAssignmentDetails';
import { Itinerary } from '../Itinerary/Itinerary';
import { StatusProgress } from '../StatusProgress/StatusProgress';

import { useStyles } from './useStyles';

import { Button, ButtonVariant } from '@/shared/ui';

type Props = {
  details: AssignmentDetailsModel;
  /** Back button slot, owned by the route. */
  backAction: ReactNode;
  /** Shown above the job's facts — what dispatch changed (dispatcher-changes). */
  banner?: ReactNode;
  /** The driver's controls above the secondary actions: the status button, "Running late". */
  primaryAction?: ReactNode;
  /** Extra content after the itinerary — the driver's status history. */
  footer?: ReactNode;
};

export function AssignmentDetails({ details, backAction, banner, primaryAction, footer }: Props) {
  const { styles } = useStyles();
  const { assignment, status, subtitle, pickupTime, dropOffTime, load, itinerary } = details;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          {backAction}
          <View style={styles.headerText}>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <Text style={styles.title} accessibilityRole="header">
              {assignment.client}
            </Text>
          </View>
        </View>

        {banner}

        <View style={styles.tiles}>
          <PlaceTile label="Pickup" time={pickupTime} place={assignment.start.place} highlight />
          <PlaceTile label="Drop-off" time={dropOffTime} place={assignment.end.place} />
        </View>

        <View style={styles.facts}>
          <View style={styles.fact} accessible accessibilityLabel={`Bus: ${assignment.bus.plate}`}>
            <Text style={styles.factLabel}>Bus</Text>
            <Text style={styles.plate}>{assignment.bus.plate}</Text>
          </View>
          <View style={styles.fact} accessible>
            <Text style={styles.factLabel}>Passengers</Text>
            <Text style={styles.factValue}>{load}</Text>
          </View>
        </View>

        {assignment.notes ? (
          <View style={styles.notes}>
            <Text style={styles.notesLabel}>Notes from dispatch</Text>
            <Text style={styles.notesText}>{assignment.notes}</Text>
          </View>
        ) : null}

        <Text style={styles.section} accessibilityRole="header">
          Itinerary
        </Text>
        <Itinerary items={itinerary} />
        {footer}
      </ScrollView>

      <View style={styles.panel}>
        <StatusProgress status={status} />
        {primaryAction}
        <View style={styles.panelActions}>
          {details.onCallDispatcher ? (
            <View style={styles.panelAction}>
              <Button
                label="Call dispatcher"
                variant={ButtonVariant.secondary}
                onPress={details.onCallDispatcher}
              />
            </View>
          ) : null}
          <View style={styles.panelAction}>
            <Button label={details.navigateLabel} variant={ButtonVariant.secondary} onPress={details.onNavigate} />
          </View>
        </View>
      </View>
    </View>
  );
}

type PlaceTileProps = { label: string; time: string; place: string; highlight?: boolean };

function PlaceTile({ label, time, place, highlight = false }: PlaceTileProps) {
  const { styles } = useStyles();
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label} at ${time}, ${place}`}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={[styles.tileTime, highlight && styles.tileTimeHighlight]}>{time}</Text>
      <Text style={styles.tilePlace}>{place}</Text>
    </View>
  );
}
