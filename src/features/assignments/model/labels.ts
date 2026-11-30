/**
 * Driver-facing names for the domain's discrete values. Sentence case, no
 * jargon: this is what the driver reads at a glance.
 */
import {
  AssignmentStatus,
  type AssignmentStatusValue,
  AssignmentType,
  type AssignmentTypeValue,
} from './constants';

export const TYPE_LABEL: Record<AssignmentTypeValue, string> = {
  [AssignmentType.shuttle]: 'Shuttle',
  [AssignmentType.tour]: 'Tour',
};

export const STATUS_LABEL: Record<AssignmentStatusValue, string> = {
  [AssignmentStatus.notStarted]: 'Not started',
  [AssignmentStatus.onTheWay]: 'On the way',
  [AssignmentStatus.arrivedAtPickup]: 'Arrived at pickup',
  [AssignmentStatus.inProgress]: 'In progress',
  [AssignmentStatus.completed]: 'Done',
  [AssignmentStatus.cancelled]: 'Cancelled',
};
