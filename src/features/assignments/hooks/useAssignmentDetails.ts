/**
 * Everything the assignment details screen renders, plus its two outward
 * actions: calling dispatch and opening the maps app at the right place.
 * Returns `null` when the job is not on the schedule (removed by dispatch, or
 * a stale link), so the screen can say so instead of crashing.
 */
import { Linking, Platform } from 'react-native';

import type { AssignmentStatusValue } from '../model/constants';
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

import { useAppSelector } from '@/store/hooks';
import { clockTimeOf, todayKey } from '@/shared/lib/time';
import { useNow } from '@/shared/lib/useNow';

export type AssignmentDetailsModel = {
  assignment: Assignment;
  status: AssignmentStatusValue;
  subtitle: string;
  pickupTime: string;
  dropOffTime: string;
  /** "38 passengers, 11 seats free". */
  load: string;
  itinerary: ItineraryItem[];
  navigateLabel: string;
  onNavigate: () => void;
  /** Absent when the schedule names no dispatcher to call. */
  onCallDispatcher?: () => void;
};

const MAPS_PROVIDER = Platform.OS === 'ios' ? MapsProvider.apple : MapsProvider.google;

/**
 * Opening a link can fail where no app handles it (the iOS simulator has no
 * phone app). There is nothing useful to show the driver then, so the
 * rejection is swallowed rather than surfacing as an unhandled error.
 */
const openLink = (url: string): void => {
  Linking.openURL(url).catch(() => undefined);
};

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
    dropOffTime: endClockLabel(assignment),
    load: loadLabel(assignment),
    itinerary: buildItinerary(assignment),
    navigateLabel: NAVIGATE_LABEL[target],
    onNavigate: () => openLink(mapsUrl(placeFor(assignment, target), MAPS_PROVIDER)),
    onCallDispatcher: dispatcher ? () => openLink(telUrl(dispatcher.phone)) : undefined,
  };
}
