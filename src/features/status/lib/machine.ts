/**
 * The driver's status flow as a pure state machine:
 * not started → on the way → arrived at pickup → in progress → completed.
 *
 * A job's progress is stored as its history of steps; the current status is
 * the last step, or the status in the schedule data while there is none.
 * Every change goes through `advance` / `undoLast`, so the history and the
 * status can never disagree.
 */
import {
  AssignmentStatus,
  type AssignmentStatusValue,
  STATUS_FLOW,
  STATUS_LABEL,
} from '@/features/assignments';
import { clockTimeAt, toEpoch } from '@/shared/lib/time';

export type HistoryEntry = {
  status: AssignmentStatusValue;
  /** When the driver tapped, ISO 8601 UTC. */
  at: string;
};

/** The step after this one, or null at the end of the flow or for a cancelled job. */
export function nextStatus(status: AssignmentStatusValue): AssignmentStatusValue | null {
  const index = STATUS_FLOW.findIndex((s) => s === status);
  if (index === -1) return null;
  return STATUS_FLOW[index + 1] ?? null;
}

/** A cancellation from dispatch wins over the driver's own steps. */
export const currentStatus = (
  history: readonly HistoryEntry[] | undefined,
  dataStatus: AssignmentStatusValue,
): AssignmentStatusValue =>
  dataStatus === AssignmentStatus.cancelled
    ? AssignmentStatus.cancelled
    : (history?.at(-1)?.status ?? dataStatus);

/**
 * Adds the next step if the job is still at `from`. A tap made on a stale
 * screen (double tap, or the status moved meanwhile) returns null and is
 * ignored instead of skipping a step.
 */
export function advance(
  history: readonly HistoryEntry[],
  dataStatus: AssignmentStatusValue,
  from: AssignmentStatusValue,
  at: string,
): HistoryEntry[] | null {
  if (currentStatus(history, dataStatus) !== from) return null;
  const next = nextStatus(from);
  return next ? [...history, { status: next, at }] : null;
}

/** Between leaving for the pickup and finishing the trip: the driver is on the road. */
export const isOnTheRoad = (status: AssignmentStatusValue): boolean =>
  status === AssignmentStatus.onTheWay ||
  status === AssignmentStatus.arrivedAtPickup ||
  status === AssignmentStatus.inProgress;

/** How long after a job's planned end it still counts as on the road (overruns happen). */
export const ON_THE_ROAD_GRACE_MS = 60 * 60_000;

/**
 * Whether a job keeps the screen on: on the road, and not long past its
 * planned end — a trip the driver forgot to complete must not keep the screen
 * on all day.
 */
export const keepsScreenOn = (status: AssignmentStatusValue, endIso: string, nowMs: number): boolean =>
  isOnTheRoad(status) && toEpoch(endIso) + ON_THE_ROAD_GRACE_MS > nowMs;

/** Drops the last step; the job falls back to the previous one (or the data status). */
export const undoLast = (history: readonly HistoryEntry[]): HistoryEntry[] => history.slice(0, -1);

/** The primary button names the next action, in the driver's own words. */
export const ACTION_LABEL: Partial<Record<AssignmentStatusValue, string>> = {
  [AssignmentStatus.notStarted]: 'I’m on my way',
  [AssignmentStatus.onTheWay]: 'I’ve arrived at pickup',
  [AssignmentStatus.arrivedAtPickup]: 'Start trip',
  [AssignmentStatus.inProgress]: 'Complete trip',
};

/** Only finishing a trip asks first: it ends the job and moves the list on. */
export const needsConfirmation = (from: AssignmentStatusValue): boolean =>
  nextStatus(from) === AssignmentStatus.completed;

/** What a recorded step is called — in the undo message and the history log. */
export const STEP_LABEL: Partial<Record<AssignmentStatusValue, string>> = {
  [AssignmentStatus.onTheWay]: 'On the way',
  [AssignmentStatus.arrivedAtPickup]: 'Arrived at pickup',
  [AssignmentStatus.inProgress]: 'Trip started',
  [AssignmentStatus.completed]: 'Trip completed',
};

export const stepLabel = (status: AssignmentStatusValue): string =>
  STEP_LABEL[status] ?? STATUS_LABEL[status];

export type HistoryRow = { key: string; label: string; time: string };

/** History log rows, oldest first, times in the operator's zone. */
export const historyRows = (history: readonly HistoryEntry[], offsetMinutes: number): HistoryRow[] =>
  history.map((entry) => ({
    key: `${entry.status}-${entry.at}`,
    label: stepLabel(entry.status),
    time: clockTimeAt(entry.at, offsetMinutes),
  }));
