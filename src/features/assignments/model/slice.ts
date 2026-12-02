/**
 * The driver's schedule as the app currently knows it: the bundled seed plus
 * the dispatcher updates received so far, on the schedule's day.
 *
 * Only the day and when each update arrived are persisted; the schedule itself
 * is derived, so a restart rebuilds exactly what the driver saw without saving
 * a copy of the data that could go stale. The day is fixed when the demo
 * starts (first launch or "Reset demo data") and is not moved on later
 * launches: statuses, delays and acknowledgements are saved per job id, so
 * the jobs they belong to must keep their dates — a trip still running after
 * midnight stays the trip it was. What the driver did to the schedule lives
 * in its own persisted slices.
 */
import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import {
  DISPATCHER_UPDATE_COUNT,
  operatorOffsetMinutes,
  replaySchedule,
  seedToday,
} from '../lib/schedule';

import type { Assignment, Schedule } from './schema';

import { appReset, stateRehydrated } from '@/store/actions';

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

export const assignmentsStateSchema = z.object({
  /** The operator's day the seed was moved onto when the demo started. */
  day: z.string().regex(DAY_KEY),
  /** When each dispatcher update arrived, in order (ISO instants). */
  receivedAt: z.array(z.iso.datetime({ offset: true })).max(DISPATCHER_UPDATE_COUNT),
});

export type AssignmentsState = z.infer<typeof assignmentsStateSchema>;

/** Lazy, so "today" is computed when the store is created, not at import. */
const createInitialState = (): AssignmentsState => ({
  day: seedToday(new Date()),
  receivedAt: [],
});

export const assignmentsSlice = createSlice({
  name: 'assignments',
  initialState: createInitialState,
  reducers: {
    /** Dispatch pushed the next update (simulated); ignored once all are in. */
    dispatcherUpdateReceived: {
      reducer(state, action: PayloadAction<{ at: string }>) {
        if (state.receivedAt.length >= DISPATCHER_UPDATE_COUNT) return;
        state.receivedAt.push(action.payload.at);
      },
      prepare: (at: string = new Date().toISOString()) => ({ payload: { at } }),
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(stateRehydrated, (state, action) => action.payload.assignments ?? state)
      .addCase(appReset, () => createInitialState());
  },
});

export const { dispatcherUpdateReceived } = assignmentsSlice.actions;

type WithAssignments = { assignments: AssignmentsState };

const selectDay = (state: WithAssignments) => state.assignments.day;
const selectReceivedAt = (state: WithAssignments) => state.assignments.receivedAt;

const selectReplayed = createSelector([selectDay, selectReceivedAt], replaySchedule);

export const selectSchedule = (state: WithAssignments): Schedule => selectReplayed(state).schedule;

/** Every received version of each job, for showing what dispatch changed. */
export const selectAssignmentVersions = (state: WithAssignments) => selectReplayed(state).versions;

/** How far the simulated dispatcher has got: "1 of 2 updates sent". */
export const selectDispatcherUpdates = createSelector([selectReceivedAt], (receivedAt) => ({
  received: receivedAt.length,
  total: DISPATCHER_UPDATE_COUNT,
}));

export const selectAssignments = (state: WithAssignments): Assignment[] =>
  selectSchedule(state).assignments;

export const selectOperatorOffset = (state: WithAssignments): number =>
  operatorOffsetMinutes(selectSchedule(state));

/** The job with this id, or undefined if it is no longer on the schedule. */
export const selectAssignmentById = (state: WithAssignments, id: string): Assignment | undefined =>
  selectAssignments(state).find((a) => a.id === id);

export const selectDispatcher = (state: WithAssignments): Schedule['dispatcher'] =>
  selectSchedule(state).dispatcher;
