/**
 * Which dispatcher changes the driver has acknowledged, by job revision.
 * Persisted, so a change confirmed before a restart stays confirmed and an
 * unconfirmed one is still flagged after it.
 */
import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import { badgesOf, pendingChanges, type PendingChange } from '../lib/changes';

import { type AssignmentsState, selectAssignmentVersions } from '@/features/assignments';
import { selectStatusLookup, type StatusState } from '@/features/status';
import { appReset, stateRehydrated } from '@/store/actions';

export const dispatcherChangesStateSchema = z.object({
  acknowledged: z.record(z.string(), z.number().int().positive()),
});

export type DispatcherChangesState = z.infer<typeof dispatcherChangesStateSchema>;

const initialState: DispatcherChangesState = { acknowledged: {} };

export const dispatcherChangesSlice = createSlice({
  name: 'dispatcherChanges',
  initialState,
  reducers: {
    /** Never moves backwards: a late tap on an older banner can't re-flag a newer change. */
    changeAcknowledged(state, action: PayloadAction<{ id: string; revision: number }>) {
      const { id, revision } = action.payload;
      state.acknowledged[id] = Math.max(state.acknowledged[id] ?? 0, revision);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(stateRehydrated, (state, action) => action.payload.dispatcherChanges ?? state)
      .addCase(appReset, () => initialState);
  },
});

export const { changeAcknowledged } = dispatcherChangesSlice.actions;

type WithChanges = {
  dispatcherChanges: DispatcherChangesState;
  assignments: AssignmentsState;
  status: StatusState;
};

const selectAcknowledged = (state: WithChanges) => state.dispatcherChanges.acknowledged;

/** Unacknowledged changes by job id. */
export const selectPendingChanges = createSelector(
  [selectAssignmentVersions, selectAcknowledged, selectStatusLookup],
  pendingChanges,
);

/** "Changed" / "New" / "Cancelled" pills for the list. */
export const selectChangeBadges = createSelector([selectPendingChanges], badgesOf);

export const selectPendingChange = (state: WithChanges, id: string): PendingChange | null =>
  selectPendingChanges(state)[id] ?? null;
