/**
 * The driver's schedule as the app currently knows it. Seeded from the bundled
 * demo data, moved onto today at launch; a dispatcher update replaces it whole.
 *
 * Not persisted: the seed is the "server", so it is re-read on every launch.
 * What the driver did to it (statuses, acknowledged changes) lives in its own
 * persisted slices.
 */
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { loadSeedSchedule, operatorOffsetMinutes } from '../lib/schedule';

import type { Assignment, Schedule } from './schema';

import { appReset } from '@/store/actions';

export type AssignmentsState = { schedule: Schedule };

/** Lazy, so "today" is computed when the store is created, not at import. */
const createInitialState = (): AssignmentsState => ({ schedule: loadSeedSchedule(new Date()) });

export const assignmentsSlice = createSlice({
  name: 'assignments',
  initialState: createInitialState,
  reducers: {
    scheduleReplaced(state, action: PayloadAction<Schedule>) {
      state.schedule = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(appReset, () => createInitialState());
  },
});

export const { scheduleReplaced } = assignmentsSlice.actions;

type WithAssignments = { assignments: AssignmentsState };

export const selectSchedule = (state: WithAssignments): Schedule => state.assignments.schedule;

export const selectAssignments = (state: WithAssignments): Assignment[] =>
  state.assignments.schedule.assignments;

export const selectOperatorOffset = (state: WithAssignments): number =>
  operatorOffsetMinutes(state.assignments.schedule);

/** The job with this id, or undefined if it is no longer on the schedule. */
export const selectAssignmentById = (state: WithAssignments, id: string): Assignment | undefined =>
  state.assignments.schedule.assignments.find((a) => a.id === id);

export const selectDispatcher = (state: WithAssignments): Schedule['dispatcher'] =>
  state.assignments.schedule.dispatcher;
