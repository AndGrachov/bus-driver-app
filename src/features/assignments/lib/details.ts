/**
 * Pure helpers of the assignment details screen: the subtitle with the day,
 * the itinerary timeline (with "+1" on stops after midnight), where
 * "Navigate" should lead right now, and the phone and maps links.
 */
import { AssignmentStatus, type AssignmentStatusValue } from '../model/constants';
import { TYPE_LABEL } from '../model/labels';
import type { Assignment } from '../model/schema';

import { passengersLabel } from './presentation';
import { freeSeats, withDayOffsets } from './timing';

import {
  clockTimeOf,
  daysBetween,
  type DayKey,
  dayKeyOf,
  formatDayLabel,
} from '@/shared/lib/time';

/** "Tour, today", "Shuttle, tomorrow", "Shuttle, Saturday 5 December". */
export function detailsSubtitle(assignment: Assignment, today: DayKey): string {
  const startDay = dayKeyOf(assignment.start.time);
  const diff = daysBetween(today, startDay);
  const day = diff === 0 ? 'today' : diff === 1 ? 'tomorrow' : formatDayLabel(startDay, today);
  return `${TYPE_LABEL[assignment.type]}, ${day}`;
}

export const StopKind = { first: 'first', middle: 'middle', last: 'last' } as const;
export type StopKindValue = (typeof StopKind)[keyof typeof StopKind];

export type ItineraryItem = {
  key: string;
  /** Wall-clock `HH:mm`. */
  time: string;
  /** "+1" for a stop after midnight, otherwise null. */
  dayMark: string | null;
  place: string;
  kind: StopKindValue;
};

const dayMarkOf = (dayOffset: number): string | null => (dayOffset > 0 ? `+${dayOffset}` : null);

const kindAt = (index: number, count: number): StopKindValue =>
  index === 0 ? StopKind.first : index === count - 1 ? StopKind.last : StopKind.middle;

/**
 * The stop list for the timeline. A job without an itinerary still gets one:
 * its pickup and drop-off, so the screen never shows an empty route.
 */
export function buildItinerary(assignment: Assignment): ItineraryItem[] {
  if (assignment.itinerary.length === 0) {
    const endOffset = daysBetween(dayKeyOf(assignment.start.time), dayKeyOf(assignment.end.time));
    return [
      {
        key: 'start',
        time: clockTimeOf(assignment.start.time),
        dayMark: null,
        place: assignment.start.place,
        kind: StopKind.first,
      },
      {
        key: 'end',
        time: clockTimeOf(assignment.end.time),
        dayMark: dayMarkOf(endOffset),
        place: assignment.end.place,
        kind: StopKind.last,
      },
    ];
  }
  const stops = withDayOffsets(assignment.itinerary, clockTimeOf(assignment.start.time));
  return stops.map((stop, index) => ({
    // Index makes the key unique: a round trip lists the same stop twice.
    key: `${index}-${stop.stop}`,
    time: stop.time,
    dayMark: dayMarkOf(stop.dayOffset),
    place: stop.stop,
    kind: kindAt(index, stops.length),
  }));
}

/** "00:20, next day, Grand Hotel" — the "+1" spelled out for screen readers. */
export const stopAccessibilityLabel = (item: ItineraryItem): string =>
  [item.time, item.dayMark ? 'next day' : null, item.place].filter(Boolean).join(', ');

export const NavigationTarget = { pickup: 'pickup', dropOff: 'dropOff' } as const;
export type NavigationTargetValue = (typeof NavigationTarget)[keyof typeof NavigationTarget];

/**
 * Until the passengers are on board the driver heads to the pickup, then to
 * the drop-off. A cancelled job has nowhere to go, so it offers no navigation.
 */
export const navigationTargetOf = (status: AssignmentStatusValue): NavigationTargetValue | null => {
  if (status === AssignmentStatus.cancelled) return null;
  return status === AssignmentStatus.inProgress || status === AssignmentStatus.completed
    ? NavigationTarget.dropOff
    : NavigationTarget.pickup;
};

export const NAVIGATE_LABEL: Record<NavigationTargetValue, string> = {
  [NavigationTarget.pickup]: 'Navigate to pickup',
  [NavigationTarget.dropOff]: 'Navigate to drop-off',
};

export const placeFor = (assignment: Assignment, target: NavigationTargetValue): string =>
  target === NavigationTarget.pickup ? assignment.start.place : assignment.end.place;

/** `tel:` link; spaces and dashes are dropped, a leading "+" is kept. */
export const telUrl = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;

export const MapsProvider = { apple: 'apple', google: 'google' } as const;
export type MapsProviderValue = (typeof MapsProvider)[keyof typeof MapsProvider];

/** Search link for a place; Apple Maps on iOS, Google Maps elsewhere (incl. web). */
export function mapsUrl(place: string, provider: MapsProviderValue): string {
  const query = encodeURIComponent(place);
  return provider === MapsProvider.apple
    ? `https://maps.apple.com/?q=${query}`
    : `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export const seatsFreeLabel = (free: number): string =>
  free === 0 ? 'fully booked' : free === 1 ? '1 seat free' : `${free} seats free`;

/** "38 passengers, 11 seats free". */
export const loadLabel = (assignment: Assignment): string =>
  `${passengersLabel(assignment.passengers)}, ${seatsFreeLabel(freeSeats(assignment))}`;
