/**
 * Turns assignments into what the "My assignments" screen shows: the next-up
 * job, the day sections under it, and the short texts a driver reads at a
 * glance ("in 25 min", "Airport to Grand Hotel", "ends 00:50 +1").
 * Pure, so every wording and edge case is unit-tested.
 */
import { AssignmentStatus, type AssignmentStatusValue } from '../model/constants';
import { STATUS_LABEL, TYPE_LABEL } from '../model/labels';
import type { Assignment } from '../model/schema';

import { type DaySection, findNextUp, groupByDay, type StatusLookup, statusOf } from './grouping';
import { endDayOffset, isFinished } from './timing';

import {
  clockTimeOf,
  daysBetween,
  type DayKey,
  dayKeyOf,
  formatDayLabel,
  toEpoch,
} from '@/shared/lib/time';

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;

export const LATER_TODAY_TITLE = 'Later today';
export const OPEN_DETAILS_HINT = 'Opens the job details';

export type ScheduleView = {
  nextUp: Assignment | null;
  /** Everything except the next-up job, which has its own card. */
  sections: DaySection[];
  /** No jobs at all from today on — the screen shows an empty state. */
  isEmpty: boolean;
};

/** Open jobs first in start order, finished ones collapse to the bottom of their day. */
function orderForDay(data: readonly Assignment[], statuses: StatusLookup): Assignment[] {
  const open = data.filter((a) => !isFinished(statusOf(a, statuses)));
  const finished = data.filter((a) => isFinished(statusOf(a, statuses)));
  return [...open, ...finished];
}

export function buildScheduleView(
  assignments: readonly Assignment[],
  now: Date,
  today: DayKey,
  statuses: StatusLookup = {},
): ScheduleView {
  const nextUp = findNextUp(assignments, now, statuses);
  const grouped = groupByDay(assignments, today, statuses);
  const nextUpSection = grouped.find((s) => s.data.some((a) => a.id === nextUp?.id));

  const sections = grouped
    .map((section) => ({
      ...section,
      // Under a next-up card for today, the rest of today reads as "Later today".
      title:
        section.dayKey === today && nextUpSection?.dayKey === today
          ? LATER_TODAY_TITLE
          : section.title,
      data: orderForDay(
        section.data.filter((a) => a.id !== nextUp?.id),
        statuses,
      ),
    }))
    .filter((section) => section.data.length > 0);

  return { nextUp, sections, isEmpty: nextUp === null && sections.length === 0 };
}

/** "25 min", "2 h", "2 h 5 min". */
export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

/**
 * The line on the yellow band: how soon the next job starts. A job the driver
 * already started is their current one; a missed start is said plainly.
 */
export function nextUpLabel(
  assignment: Assignment,
  now: Date,
  today: DayKey,
  statuses: StatusLookup = {},
): string {
  if (statusOf(assignment, statuses) !== AssignmentStatus.notStarted) return 'Your current job';

  const minutes = Math.round((toEpoch(assignment.start.time) - now.getTime()) / MS_PER_MINUTE);
  if (minutes === 0) return 'Next up, starts now';
  if (minutes < 0) return `Next up, was due ${formatDuration(-minutes)} ago`;

  const startDay = dayKeyOf(assignment.start.time);
  const daysAhead = daysBetween(today, startDay);
  if (daysAhead === 1) return 'Next up tomorrow';
  if (daysAhead > 1) return `Next up on ${formatDayLabel(startDay, today)}`;
  return `Next up in ${formatDuration(minutes)}`;
}

/** Text before the first comma: "Central Bus Station, Bay 4" → "Central Bus Station". */
export const shortPlace = (place: string): string => place.split(',')[0]?.trim() || place;

/** "Central Bus Station to Northfield Plant", or "Round trip from …" when both ends match. */
export function routeLabel(assignment: Assignment): string {
  const from = shortPlace(assignment.start.place);
  const to = shortPlace(assignment.end.place);
  return from === to ? `Round trip from ${from}` : `${from} to ${to}`;
}

/** End clock time with the "+1" marker for jobs that run past midnight. */
export function endClockLabel(assignment: Assignment): string {
  const offset = endDayOffset(assignment);
  const clock = clockTimeOf(assignment.end.time);
  return offset > 0 ? `${clock} +${offset}` : clock;
}

/** Shown under a row's start time only when the job ends on a later day. */
export const crossesMidnightLabel = (assignment: Assignment): string | null =>
  endDayOffset(assignment) > 0 ? `ends ${endClockLabel(assignment)}` : null;

export const passengersLabel = (count: number): string =>
  count === 1 ? '1 passenger' : `${count} passengers`;

/** "Shuttle, 42 passengers". */
export const metaLabel = (assignment: Assignment): string =>
  `${TYPE_LABEL[assignment.type]}, ${passengersLabel(assignment.passengers)}`;

export const NOT_REPORTED_LABEL = 'Not reported';

/**
 * A job whose end time has passed while the driver never started it. It stays
 * on the list (the driver can still report it), flagged so it isn't mistaken
 * for an upcoming job.
 */
export const isUnreported = (
  assignment: Assignment,
  status: AssignmentStatusValue,
  now: Date,
): boolean => status === AssignmentStatus.notStarted && toEpoch(assignment.end.time) < now.getTime();

/** What the row says about its status; nothing for a job that simply hasn't started yet. */
export function rowStatusLabel(
  assignment: Assignment,
  status: AssignmentStatusValue,
  now: Date,
): string | null {
  if (isUnreported(assignment, status, now)) return NOT_REPORTED_LABEL;
  return status === AssignmentStatus.notStarted ? null : STATUS_LABEL[status];
}

/** One sentence for screen readers, in the order the row is read visually. */
export function rowAccessibilityLabel(
  assignment: Assignment,
  status: AssignmentStatusValue,
  now: Date,
  badge: string | null = null,
): string {
  const parts = [
    badge,
    `${clockTimeOf(assignment.start.time)}`,
    crossesMidnightLabel(assignment),
    routeLabel(assignment),
    metaLabel(assignment),
    rowStatusLabel(assignment, status, now),
  ];
  return parts.filter(Boolean).join(', ');
}
