/**
 * Everything the assignment details screen renders, plus its two outward
 * actions: calling dispatch and opening the maps app at the right place.
 * Returns `null` when the job is not on the schedule (removed by dispatch, or
 * a stale link), so the screen can say so instead of crashing.
 */
import { Alert, Linking, Platform } from 'react-native';

import { type AssignmentStatusValue, AssignmentStatus } from '../model/constants';
import type { Assignment } from '../model/schema';
import { selectAssignmentById, selectDispatcher, selectOperatorOffset } from '../model/slice';
import { type StatusLookup, statusOf } from '../lib/grouping';
import {
  buildItinerary,
  detailsSubtitle,
  type ItineraryItem,
  MapsProvider,
  mapsUrl,
  NAVIGATE_LABEL,
  navigationTargetOf,
  placeFor,
  loadLabel,
  telUrl,
} from '../lib/details';
import { endClockLabel } from '../lib/presentation';
import { isFinished } from '../lib/timing';

import { useAppSelector } from '@/store/hooks';
import { clockTimeOf, todayKey } from '@/shared/lib/time';
import { useNow } from '@/shared/lib/useNow';

export type AssignmentDetailsModel = {
  assignment: Assignment;
  status: AssignmentStatusValue;
  subtitle: string;
  pickupTime: string;
  /** The pickup time stands out only while the driver still has to make it. */
  highlightPickup: boolean;
  dropOffTime: string;
  /** "38 passengers, 11 seats free". */
  load: string;
  itinerary: ItineraryItem[];
  /** Absent for a cancelled job: there is nowhere to go. */
  navigate: { label: string; onPress: () => void } | null;
  /** Absent when the schedule names no dispatcher to call. */
  onCallDispatcher?: () => void;
};

const MAPS_PROVIDER = Platform.OS === 'ios' ? MapsProvider.apple : MapsProvider.google;

/**
 * Opening a link can fail where no app handles it (a tablet or simulator
 * without a phone app). `onFail` tells the driver what to do instead; without
 * it the rejection is swallowed rather than surfacing as an unhandled error.
 */
const openLink = (url: string, onFail?: () => void): void => {
  Linking.openURL(url).catch(() => onFail?.());
};

/** The number stays readable when this device can't place the call itself. */
const showNumber = (name: string, phone: string) => () =>
  Alert.alert('Can’t call from this device', `Call ${name} on ${phone} from your phone.`);

export function useAssignmentDetails(
  id: string,
  statuses: StatusLookup = {},
): AssignmentDetailsModel | null {
  const assignment = useAppSelector((state) => selectAssignmentById(state, id));
  const dispatcher = useAppSelector(selectDispatcher);
  const offset = useAppSelector(selectOperatorOffset);
  const today = todayKey(useNow(), offset);

  if (!assignment) return null;

  const status = statusOf(assignment, statuses);
  const target = navigationTargetOf(status);

  return {
    assignment,
    status,
    subtitle: detailsSubtitle(assignment, today),
    pickupTime: clockTimeOf(assignment.start.time),
    highlightPickup: !isFinished(status) && status !== AssignmentStatus.inProgress,
    dropOffTime: endClockLabel(assignment),
    load: loadLabel(assignment),
    itinerary: buildItinerary(assignment),
    navigate: target
      ? {
          label: NAVIGATE_LABEL[target],
          onPress: () => openLink(mapsUrl(placeFor(assignment, target), MAPS_PROVIDER)),
        }
      : null,
    onCallDispatcher: dispatcher
      ? () => openLink(telUrl(dispatcher.phone), showNumber(dispatcher.name, dispatcher.phone))
      : undefined,
  };
}
