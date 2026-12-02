/**
 * What dispatch changed since the driver last looked, as pure functions.
 *
 * Every job keeps all versions the phone received. The baseline is the version
 * the driver acknowledged, or — before any acknowledgement — the one from the
 * original schedule. A newer version than the baseline is a pending change;
 * a job dispatch added has no baseline and is pending as "new".
 */
import {
  type Assignment,
  AssignmentStatus,
  type AssignmentVersions,
  type BadgeLookup,
  endClockLabel,
  shortPlace,
  type StatusLookup,
} from '@/features/assignments';
import { clockTimeOf, dayKeyOf, formatLongDate } from '@/shared/lib/time';

export const ChangeKind = {
  updated: 'updated',
  added: 'added',
  cancelled: 'cancelled',
} as const;
export type ChangeKindValue = (typeof ChangeKind)[keyof typeof ChangeKind];

/**
 * The pill on the list. A cancelled job says "Changed": the row already
 * shows "Cancelled" as its status, so repeating it would add nothing.
 */
export const CHANGE_BADGE: Record<ChangeKindValue, string> = {
  [ChangeKind.updated]: 'Changed',
  [ChangeKind.added]: 'New',
  [ChangeKind.cancelled]: 'Changed',
};

/** The banner's headline on the details screen. */
export const CHANGE_TITLE: Record<ChangeKindValue, string> = {
  [ChangeKind.updated]: 'Dispatch changed this job',
  [ChangeKind.added]: 'New job from dispatch',
  [ChangeKind.cancelled]: 'Dispatch cancelled this job',
};

export type FieldChange = {
  key: string;
  label: string;
  before: string;
  after: string;
};

export type PendingChange = {
  id: string;
  /** Acknowledging stores this, so a later update shows up again. */
  revision: number;
  kind: ChangeKindValue;
  changes: FieldChange[];
};

/** Acknowledged revision per job id. */
export type AcknowledgedRevisions = Readonly<Record<string, number | undefined>>;

const NO_NOTES = 'None';

/** "10:00", or "10:00, Thursday 3 December" when the job moved to another day. */
const pickupLabel = (assignment: Assignment, other: Assignment): string => {
  const clock = clockTimeOf(assignment.start.time);
  const sameDay = dayKeyOf(assignment.start.time) === dayKeyOf(other.start.time);
  return sameDay ? clock : `${clock}, ${formatLongDate(dayKeyOf(assignment.start.time))}`;
};

const stopsLabel = (assignment: Assignment): string =>
  assignment.itinerary.map((s) => shortPlace(s.stop)).join(', ');

/**
 * The fields a driver acts on, in the order they matter on the road. Stop
 * times are left out: they follow the pickup time, which is listed itself.
 */
const FIELDS: readonly {
  key: string;
  label: string;
  read: (a: Assignment, other: Assignment) => string;
}[] = [
  { key: 'pickupTime', label: 'Pickup time', read: pickupLabel },
  { key: 'pickupPlace', label: 'Pickup', read: (a) => a.start.place },
  { key: 'dropOffTime', label: 'Drop-off time', read: (a) => endClockLabel(a) },
  { key: 'dropOffPlace', label: 'Drop-off', read: (a) => a.end.place },
  {
    key: 'bus',
    label: 'Bus',
    read: (a) => `${a.bus.plate}, ${a.bus.seats} seats`,
  },
  { key: 'passengers', label: 'Passengers', read: (a) => String(a.passengers) },
  { key: 'stops', label: 'Stops', read: stopsLabel },
  { key: 'client', label: 'Client', read: (a) => a.client },
  { key: 'notes', label: 'Notes', read: (a) => a.notes ?? NO_NOTES },
];

/** Field-by-field differences, as the driver reads them. */
export function diffAssignments(before: Assignment, after: Assignment): FieldChange[] {
  return FIELDS.flatMap(({ key, label, read }) => {
    const was = read(before, after);
    const now = read(after, before);
    return was === now ? [] : [{ key, label, before: was, after: now }];
  });
}

export function pendingChangeOf(
  id: string,
  { fromSeed, versions }: AssignmentVersions,
  acknowledged: number | undefined,
): PendingChange | null {
  const current = versions.at(-1);
  if (!current) return null;
  const baseline =
    acknowledged !== undefined
      ? // The newest version the driver had seen. Normally the acknowledged
        // revision itself; if that one is unknown (saved state that no longer
        // matches the data), the latest older one rather than "new job".
        versions.findLast((v) => v.revision <= acknowledged)
      : fromSeed
        ? versions[0]
        : undefined;

  if (!baseline) {
    // Added by dispatch and not yet seen.
    return {
      id,
      revision: current.revision,
      kind: ChangeKind.added,
      changes: [],
    };
  }
  if (current.revision <= baseline.revision) return null;

  const kind =
    current.status === AssignmentStatus.cancelled && baseline.status !== AssignmentStatus.cancelled
      ? ChangeKind.cancelled
      : ChangeKind.updated;
  const changes = diffAssignments(baseline, current);
  // A new revision with nothing the driver acts on is not worth interrupting for.
  if (kind === ChangeKind.updated && changes.length === 0) return null;
  return { id, revision: current.revision, kind, changes };
}

/**
 * Unacknowledged changes by job id. A job the driver has already completed is
 * left out: nothing dispatch changes on it can be acted on any more.
 */
export function pendingChanges(
  versions: Readonly<Record<string, AssignmentVersions>>,
  acknowledged: AcknowledgedRevisions,
  statuses: StatusLookup = {},
): Record<string, PendingChange> {
  const pending: Record<string, PendingChange> = {};
  for (const [id, entry] of Object.entries(versions)) {
    if (statuses[id] === AssignmentStatus.completed) continue;
    const change = pendingChangeOf(id, entry, acknowledged[id]);
    if (change) pending[id] = change;
  }
  return pending;
}

export const badgesOf = (pending: Readonly<Record<string, PendingChange>>): BadgeLookup =>
  Object.fromEntries(Object.values(pending).map((c) => [c.id, CHANGE_BADGE[c.kind]]));

/** One sentence per change for screen readers: "Pickup time changed from 09:30 to 10:00". */
export const fieldChangeAccessibilityLabel = ({ label, before, after }: FieldChange): string =>
  `${label} changed from ${before} to ${after}`;
