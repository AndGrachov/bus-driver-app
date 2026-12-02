/**
 * Loading the schedule: validate the raw payload and move the bundled demo
 * data onto the schedule's day, so the app opens with a live day instead of a
 * fixed date in the past.
 *
 * The bundled data stands in for the server: a seed schedule plus an ordered
 * list of dispatcher updates. The schedule the driver sees is the seed with
 * the updates received so far replayed on it. Each update picks its jobs when
 * it arrives ("the next job that hasn't started"), so only the day and the
 * moments the updates arrived need saving: replaying them gives the same
 * schedule after a restart.
 */
import type { z } from 'zod';

import updates from '../data/dispatcherUpdates.json';
import seed from '../data/schedule.json';
import { AssignmentStatus } from '../model/constants';
import {
  type Assignment,
  type DispatcherUpdate,
  dispatcherUpdateSchema,
  type JobChange,
  scheduleSchema,
  type Schedule,
} from '../model/schema';

import {
  daysBetween,
  type DayKey,
  isoAt,
  offsetOf,
  offsetToMinutes,
  shiftClock,
  shiftIsoByDays,
  shiftIsoByMinutes,
  toEpoch,
  todayKey,
} from '@/shared/lib/time';

/** The day the bundled JSON was authored around; it is mapped onto today. */
export const SEED_ANCHOR_DAY: DayKey = '2026-12-02';

function parseOrThrow<T>(schema: z.ZodType<T>, raw: unknown, what: string): T {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const first = result.error.issues[0];
    const where = first?.path.join('.') || 'root';
    throw new Error(`Invalid ${what} at "${where}": ${first?.message ?? 'unknown error'}`);
  }
  return result.data;
}

/** Validates an unknown payload; throws with a readable message on bad data. */
export const parseSchedule = (raw: unknown): Schedule =>
  parseOrThrow(scheduleSchema, raw, 'schedule');

export const parseDispatcherUpdates = (raw: unknown): DispatcherUpdate[] =>
  parseOrThrow(dispatcherUpdateSchema.array(), raw, 'dispatcher updates');

/** Validated once at startup, so bad demo data fails loudly at launch. */
const SEED = parseSchedule(seed);
const UPDATES = parseDispatcherUpdates(updates);

/** How many dispatcher updates the demo can send. */
export const DISPATCHER_UPDATE_COUNT = UPDATES.length;

/** Operator offset in minutes, taken from the data itself (all jobs share it). */
export function operatorOffsetMinutes(schedule: Schedule): number {
  const first = schedule.assignments[0];
  return first ? offsetToMinutes(offsetOf(first.start.time)) : 0;
}

const rebaseAssignment = (assignment: Assignment, days: number): Assignment =>
  days === 0
    ? assignment
    : {
        ...assignment,
        start: {
          ...assignment.start,
          time: shiftIsoByDays(assignment.start.time, days),
        },
        end: {
          ...assignment.end,
          time: shiftIsoByDays(assignment.end.time, days),
        },
        updatedAt: shiftIsoByDays(assignment.updatedAt, days),
      };

/** Shifts every timestamp by whole days; wall-clock times and offsets stay. */
export function rebaseSchedule(schedule: Schedule, fromDay: DayKey, toDay: DayKey): Schedule {
  const days = daysBetween(fromDay, toDay);
  if (days === 0) return schedule;
  return {
    ...schedule,
    assignments: schedule.assignments.map((a) => rebaseAssignment(a, days)),
  };
}

/** The operator's today for the bundled data (the seed carries the offset). */
export const seedToday = (now: Date): DayKey => todayKey(now, operatorOffsetMinutes(SEED));

/** Never more than the demo has, whatever a saved list says. */
export const clampUpdateCount = (count: number): number =>
  Math.min(Math.max(0, Math.trunc(count)), DISPATCHER_UPDATE_COUNT);

const byStart = (a: Assignment, b: Assignment): number =>
  toEpoch(a.start.time) - toEpoch(b.start.time);

/** Jobs still ahead at `atMs`, soonest first: the targets a prepared change can pick. */
const upcomingAt = (assignments: readonly Assignment[], atMs: number): Assignment[] =>
  assignments
    .filter((a) => a.status !== AssignmentStatus.cancelled && toEpoch(a.start.time) > atMs)
    .sort(byStart);

/** The job's next version with one prepared change applied. */
export function applyJobChange(job: Assignment, change: JobChange, updatedAt: string): Assignment {
  const shift = change.shiftMinutes ?? 0;
  return {
    ...job,
    start: { ...job.start, time: shiftIsoByMinutes(job.start.time, shift) },
    end: { ...job.end, time: shiftIsoByMinutes(job.end.time, shift) },
    itinerary: job.itinerary.map((stop) => ({
      ...stop,
      time: shiftClock(stop.time, shift),
    })),
    passengers: Math.max(0, job.passengers + (change.passengersDelta ?? 0)),
    bus: change.bus ?? job.bus,
    status: change.cancel ? AssignmentStatus.cancelled : job.status,
    notes: change.notes ?? job.notes,
    revision: job.revision + 1,
    updatedAt,
  };
}

/** An added job that would already be over when it arrives moves on by whole days. */
function addedJobAt(job: Assignment, atMs: number): Assignment {
  let moved = job;
  while (toEpoch(moved.start.time) <= atMs) moved = rebaseAssignment(moved, 1);
  return moved;
}

/**
 * The new versions one update brings when it arrives at `atMs`. A change whose
 * target doesn't exist (nothing that far ahead) is skipped.
 */
export function resolveUpdate(
  schedule: Schedule,
  update: DispatcherUpdate,
  atMs: number,
): Assignment[] {
  const upcoming = upcomingAt(schedule.assignments, atMs);
  const updatedAt = isoAt(atMs, operatorOffsetMinutes(schedule));
  const changed = update.changes.flatMap((change) => {
    const job = upcoming[change.target.upcoming];
    return job ? [applyJobChange(job, change, updatedAt)] : [];
  });
  return [...changed, ...update.added.map((job) => addedJobAt(job, atMs))];
}

/** A new version replaces the job with the same id; an unknown id is added. */
export function applyVersions(schedule: Schedule, incoming: readonly Assignment[]): Schedule {
  const byId = new Map(incoming.map((a) => [a.id, a]));
  const replaced = schedule.assignments.map((a) => byId.get(a.id) ?? a);
  const known = new Set(schedule.assignments.map((a) => a.id));
  const added = incoming.filter((a) => !known.has(a.id));
  return { ...schedule, assignments: [...replaced, ...added] };
}

/**
 * Every version of a job the phone has received, oldest first. `fromSeed` is
 * false for a job that dispatch added later, which has no earlier version.
 */
export type AssignmentVersions = { fromSeed: boolean; versions: Assignment[] };

export type ReplayedSchedule = {
  schedule: Schedule;
  versions: Record<string, AssignmentVersions>;
};

/**
 * The seed moved onto `day`, with the updates received at `receivedAt`
 * (ISO instants, in order) replayed on it.
 */
export function replaySchedule(day: DayKey, receivedAt: readonly string[]): ReplayedSchedule {
  let schedule = rebaseSchedule(SEED, SEED_ANCHOR_DAY, day);
  const versions: Record<string, AssignmentVersions> = {};
  for (const assignment of schedule.assignments) {
    versions[assignment.id] = { fromSeed: true, versions: [assignment] };
  }
  const shiftDays = daysBetween(SEED_ANCHOR_DAY, day);
  UPDATES.slice(0, clampUpdateCount(receivedAt.length)).forEach((authored, index) => {
    const update = {
      ...authored,
      added: authored.added.map((a) => rebaseAssignment(a, shiftDays)),
    };
    const incoming = resolveUpdate(schedule, update, toEpoch(receivedAt[index] ?? ''));
    for (const assignment of incoming) {
      const entry = (versions[assignment.id] ??= {
        fromSeed: false,
        versions: [],
      });
      entry.versions.push(assignment);
    }
    schedule = applyVersions(schedule, incoming);
  });
  return { schedule, versions };
}

/** The bundled demo schedule, validated and moved onto the operator's today. */
export const loadSeedSchedule = (now: Date): Schedule =>
  replaySchedule(seedToday(now), []).schedule;

/**
 * The demo week is over once every job on it has ended: the app then starts
 * a fresh one instead of opening on an empty list.
 */
export const isScheduleOver = (schedule: Schedule, now: Date): boolean =>
  schedule.assignments.every((a) => toEpoch(a.end.time) < now.getTime());
