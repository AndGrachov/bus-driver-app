/**
 * Runtime schema of the schedule payload. The local JSON (and, later, a real
 * API) is validated once at the boundary so the rest of the app can trust the
 * types; a malformed file fails loudly instead of rendering half a screen.
 *
 * Base shape follows the dispatcher export; additions are marked "extension"
 * and documented in the README.
 */
import { z } from 'zod';

import { isClockTime, isIsoWithOffset, toEpoch } from '@/shared/lib/time';

import { AssignmentStatus, AssignmentType } from './constants';

const isoWithOffset = z.string().refine(isIsoWithOffset, 'ISO timestamp with offset expected');
const clockTime = z.string().refine(isClockTime, 'HH:mm expected');

const placeTimeSchema = z.object({
  time: isoWithOffset,
  place: z.string().min(1),
});

const stopSchema = z.object({
  time: clockTime,
  stop: z.string().min(1),
});

const busSchema = z.object({
  plate: z.string().min(1),
  seats: z.number().int().positive(),
});

export const assignmentSchema = z
  .object({
    id: z.string().min(1),
    type: z.enum([AssignmentType.shuttle, AssignmentType.tour]),
    client: z.string().min(1),
    bus: busSchema,
    start: placeTimeSchema,
    end: placeTimeSchema,
    passengers: z.number().int().nonnegative(),
    itinerary: z.array(stopSchema),
    status: z.enum([
      AssignmentStatus.notStarted,
      AssignmentStatus.onTheWay,
      AssignmentStatus.arrivedAtPickup,
      AssignmentStatus.inProgress,
      AssignmentStatus.completed,
      AssignmentStatus.cancelled,
    ]),
    updatedAt: isoWithOffset,
    /** Extension: increments on every dispatcher edit; drives change detection. */
    revision: z.number().int().positive().default(1),
    /** Extension: free-text instructions from the dispatcher. */
    notes: z.string().optional(),
  })
  // A job that ends before it starts would read as missed before it begins.
  .refine((a) => toEpoch(a.end.time) > toEpoch(a.start.time), {
    message: 'End time must be after the start time',
    path: ['end', 'time'],
  });

export const scheduleSchema = z.object({
  driver: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
  }),
  /** Extension: who the driver calls when something goes wrong. */
  dispatcher: z
    .object({
      name: z.string().min(1),
      phone: z.string().min(1),
    })
    .optional(),
  assignments: z.array(assignmentSchema),
});

/**
 * Extension: one prepared change from dispatch (demo data). It names its job
 * by position, not id — `upcoming: 0` is the next job that hasn't started when
 * the update arrives — so the demo always changes a job that is still ahead,
 * whatever the time of day. Dispatch cancels jobs rather than deleting them,
 * so the driver is told.
 */
export const jobChangeSchema = z.object({
  target: z.object({ upcoming: z.number().int().nonnegative() }),
  /** Moves the pickup, the stops and the drop-off by this many minutes. */
  shiftMinutes: z.number().int().optional(),
  passengersDelta: z.number().int().optional(),
  bus: busSchema.optional(),
  cancel: z.boolean().optional(),
  notes: z.string().min(1).optional(),
});

/**
 * Extension: one push from dispatch — changes to jobs on the schedule and
 * whole new jobs (authored on the seed's day, moved with it).
 */
export const dispatcherUpdateSchema = z
  .object({
    changes: z.array(jobChangeSchema).default([]),
    added: z.array(assignmentSchema).default([]),
  })
  .refine((u) => u.changes.length + u.added.length > 0, 'An update must change or add a job');

export type JobChange = z.infer<typeof jobChangeSchema>;

export type DispatcherUpdate = z.infer<typeof dispatcherUpdateSchema>;
export type Assignment = z.infer<typeof assignmentSchema>;
export type Schedule = z.infer<typeof scheduleSchema>;
export type Stop = z.infer<typeof stopSchema>;
export type PlaceTime = z.infer<typeof placeTimeSchema>;
