/**
 * Loading the schedule: validate the raw payload and move the bundled demo
 * data onto "today", so the app always opens with a live day instead of a
 * fixed date in the past.
 *
 * The bundled data stands in for the server: a seed schedule plus an ordered
 * list of dispatcher updates. The schedule the driver sees is the seed with
 * the updates received so far applied, so only that count needs saving.
 */
import type { z } from 'zod';

import updates from '../data/dispatcherUpdates.json';
import seed from '../data/schedule.json';
import {
  type Assignment,
  type DispatcherUpdate,
  dispatcherUpdateSchema,
  scheduleSchema,
  type Schedule,
} from '../model/schema';

import {
  daysBetween,
  type DayKey,
  offsetOf,
  offsetToMinutes,
  shiftIsoByDays,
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

/** A new version replaces the job with the same id; an unknown id is added. */
export function applyDispatcherUpdate(schedule: Schedule, update: DispatcherUpdate): Schedule {
  const incoming = new Map(update.assignments.map((a) => [a.id, a]));
  const replaced = schedule.assignments.map((a) => incoming.get(a.id) ?? a);
  const known = new Set(schedule.assignments.map((a) => a.id));
  const added = update.assignments.filter((a) => !known.has(a.id));
  return { ...schedule, assignments: [...replaced, ...added] };
}

/** The operator's today for the bundled data (the seed carries the offset). */
export const seedToday = (now: Date): DayKey => todayKey(now, operatorOffsetMinutes(SEED));

/** Never more than the demo has, whatever a saved count says. */
export const clampUpdateCount = (count: number): number =>
  Math.min(Math.max(0, Math.trunc(count)), DISPATCHER_UPDATE_COUNT);

/** The seed with the first `updatesReceived` dispatcher updates, moved onto `today`. */
export function loadSchedule(today: DayKey, updatesReceived: number): Schedule {
  const applied = UPDATES.slice(0, clampUpdateCount(updatesReceived)).reduce(
    applyDispatcherUpdate,
    SEED,
  );
  return rebaseSchedule(applied, SEED_ANCHOR_DAY, today);
}

/** The bundled demo schedule, validated and moved onto the operator's today. */
export const loadSeedSchedule = (now: Date): Schedule => loadSchedule(seedToday(now), 0);

/**
 * Every version of a job the phone has received, oldest first. `fromSeed` is
 * false for a job that dispatch added later, which has no earlier version.
 */
export type AssignmentVersions = { fromSeed: boolean; versions: Assignment[] };

export function versionsById(
  today: DayKey,
  updatesReceived: number,
): Record<string, AssignmentVersions> {
  const days = daysBetween(SEED_ANCHOR_DAY, today);
  const byId: Record<string, AssignmentVersions> = {};
  for (const assignment of SEED.assignments) {
    byId[assignment.id] = {
      fromSeed: true,
      versions: [rebaseAssignment(assignment, days)],
    };
  }
  for (const update of UPDATES.slice(0, clampUpdateCount(updatesReceived))) {
    for (const assignment of update.assignments) {
      const entry = (byId[assignment.id] ??= { fromSeed: false, versions: [] });
      entry.versions.push(rebaseAssignment(assignment, days));
    }
  }
  return byId;
}
