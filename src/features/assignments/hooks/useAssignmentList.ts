/**
 * Everything the "My assignments" screen renders, derived from the schedule in
 * the store and a ticking clock. "Today" is the operator's day, not the
 * device's, so a phone in another timezone groups jobs the way dispatch does.
 */
import type { AssignmentStatusValue } from '../model/constants';
import type { Assignment } from '../model/schema';
import { selectAssignments, selectOperatorOffset } from '../model/slice';
import type { BadgeLookup, StatusLookup } from '../lib/grouping';
import { statusOf } from '../lib/grouping';
import {
  buildScheduleView,
  isUnreported,
  nextUpLabel,
  rowAccessibilityLabel,
  rowStatusLabel,
} from '../lib/presentation';

import { useAppSelector } from '@/store/hooks';
import { type DayKey, formatLongDate, todayKey } from '@/shared/lib/time';
import { useNow } from '@/shared/lib/useNow';

export type AssignmentItem = {
  assignment: Assignment;
  status: AssignmentStatusValue;
  /** Short status text for the row, or null for a job that hasn't started yet. */
  statusLabel: string | null;
  /** Ended without being started — needs the driver's attention. */
  unreported: boolean;
  /** A flag from another feature ("Changed" by dispatch), or null. */
  badge: string | null;
  accessibilityLabel: string;
};

export type AssignmentListSection = {
  key: string;
  dayKey: DayKey;
  title: string;
  data: AssignmentItem[];
};

export type NextUp = AssignmentItem & { label: string };

export type AssignmentListModel = {
  /** "Wednesday 2 December", the operator's today. */
  dateLabel: string;
  nextUp: NextUp | null;
  sections: AssignmentListSection[];
  isEmpty: boolean;
};

/**
 * @param statuses driver-reported statuses by id; until the status feature
 *   provides them, the status in the schedule data is used.
 * @param badges short flags by id, e.g. unacknowledged dispatcher changes.
 */
export function useAssignmentList(
  statuses: StatusLookup = {},
  badges: BadgeLookup = {},
): AssignmentListModel {
  const assignments = useAppSelector(selectAssignments);
  const offset = useAppSelector(selectOperatorOffset);
  const now = useNow();
  const today = todayKey(now, offset);

  const view = buildScheduleView(assignments, now, today, statuses);
  const toItem = (assignment: Assignment): AssignmentItem => {
    const status = statusOf(assignment, statuses);
    const badge = badges[assignment.id] ?? null;
    return {
      assignment,
      status,
      statusLabel: rowStatusLabel(assignment, status, now),
      unreported: isUnreported(assignment, status, now),
      badge,
      accessibilityLabel: rowAccessibilityLabel(assignment, status, now, badge),
    };
  };

  return {
    dateLabel: formatLongDate(today),
    nextUp: view.nextUp
      ? { ...toItem(view.nextUp), label: nextUpLabel(view.nextUp, now, today, statuses) }
      : null,
    sections: view.sections.map((section) => ({ ...section, data: section.data.map(toItem) })),
    isEmpty: view.isEmpty,
  };
}
