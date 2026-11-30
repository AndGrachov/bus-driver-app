/**
 * "Running late" reports, as pure functions. A driver can tell dispatch how
 * late they expect to be at the pickup, until they get there; after that the
 * pickup time no longer matters and the report stops showing.
 */
import {
  type Assignment,
  AssignmentStatus,
  type AssignmentStatusValue,
} from '@/features/assignments';
import { clockTimeAt, toEpoch } from '@/shared/lib/time';

export type DelayReport = {
  /** Expected delay at the pickup, in minutes. */
  minutes: number;
  /** When the driver reported it, ISO 8601 UTC. */
  at: string;
};

/** Rough steps a driver can judge at a glance; more precision isn't real. */
export const DELAY_OPTIONS = [5, 10, 15, 30] as const;

/** The last option means "or more": past half an hour dispatch will call anyway. */
const LONGEST_DELAY = Math.max(...DELAY_OPTIONS);

export const delayLabel = (minutes: number): string =>
  minutes >= LONGEST_DELAY ? `${minutes} min or more` : `About ${minutes} min`;

/**
 * A delay matters only until the driver is at the pickup, and only while the
 * job could still happen: once its end time has passed it is a missed job
 * ("Not reported"), and that needs a call, not a delay estimate.
 */
export const canReportDelay = (
  assignment: Assignment,
  status: AssignmentStatusValue,
  now: Date,
): boolean =>
  (status === AssignmentStatus.notStarted || status === AssignmentStatus.onTheWay) &&
  toEpoch(assignment.end.time) > now.getTime();

/** "Dispatch knows you're about 10 min late (told at 05:12)." */
export const delayNotice = (report: DelayReport, offsetMinutes: number): string =>
  `Dispatch knows you're ${delayLabel(report.minutes).toLowerCase()} late (told at ${clockTimeAt(report.at, offsetMinutes)}).`;
