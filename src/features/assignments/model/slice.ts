/**
 * The driver's schedule as the app currently knows it: the bundled seed plus
 * the dispatcher updates received so far, moved onto today.
 *
 * Only `updatesReceived` is persisted. The schedule itself is derived, so a
 * restart rebuilds exactly what the driver saw, on the right day, without
 * saving a copy of the data that could go stale. What the driver did to it
 * (statuses, acknowledged changes) lives in its own persisted slices.
 */
import { createSelector, createSlice } from '@reduxjs/toolkit';
import { z } from 'zod';

import {
  clampUpdateCount,
  DISPATCHER_UPDATE_COUNT,
  loadSchedule,
  operatorOffsetMinutes,
  seedToday,
  versionsById,
} from '../lib/schedule';

import type { Assignment, Schedule } from './schema';

import { appReset, stateRehydrated } from '@/store/actions';
import type { DayKey } from '@/shared/lib/time';

/** The persisted part; `today` is recomputed on every launch. */
export const assignmentsStateSchema = z.object({
  updatesReceived: z.number().int().nonnegative(),
});

export type AssignmentsState = z.infer<typeof assignmentsStateSchema> & {
  /** The operator's day the seed was moved onto when the app started. */
  today: DayKey;
};

/** Lazy, so "today" is computed when the store is created, not at import. */
const createInitialState = (): AssignmentsState => ({
  today: seedToday(new Date()),
  updatesReceived: 0,
});

export const assignmentsSlice = createSlice({
  name: 'assignments',
  initialState: createInitialState,
  reducers: {
    /** Dispatch pushed the next update (simulated); ignored once all are in. */
    dispatcherUpdateReceived(state) {
      state.updatesReceived = clampUpdateCount(state.updatesReceived + 1);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(stateRehydrated, (state, action) => {
        const saved = action.payload.assignments;
        if (saved) state.updatesReceived = clampUpdateCount(saved.updatesReceived);
      })
      .addCase(appReset, () => createInitialState());
  },
});

export const { dispatcherUpdateReceived } = assignmentsSlice.actions;

type WithAssignments = { assignments: AssignmentsState };

const selectToday = (state: WithAssignments) => state.assignments.today;
const selectUpdatesReceived = (state: WithAssignments) => state.assignments.updatesReceived;

export const selectSchedule = createSelector([selectToday, selectUpdatesReceived], loadSchedule);

/** Every received version of each job, for showing what dispatch changed. */
export const selectAssignmentVersions = createSelector(
  [selectToday, selectUpdatesReceived],
  versionsById,
);

/** How far the simulated dispatcher has got: "1 of 2 updates sent". */
export const selectDispatcherUpdates = createSelector([selectUpdatesReceived], (received) => ({
  received,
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
