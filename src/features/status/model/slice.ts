/**
 * Driver-reported progress per job, persisted so it survives an app restart
 * or a phone that runs out of battery mid-shift. Stores only the history of
 * steps; the status is derived from it (see `lib/machine`).
 */
import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import { advance, currentStatus, type HistoryEntry, undoLast } from '../lib/machine';

import {
  AssignmentStatus,
  type AssignmentStatusValue,
  type StatusLookup,
} from '@/features/assignments';
import { appReset, stateRehydrated } from '@/store/actions';

const statusValueSchema = z.enum(AssignmentStatus);

const historyEntrySchema = z.object({
  status: statusValueSchema,
  at: z.iso.datetime(),
});

export const statusStateSchema = z.object({
  byId: z.record(z.string(), z.array(historyEntrySchema)),
});

export type StatusState = z.infer<typeof statusStateSchema>;

const initialState: StatusState = { byId: {} };

type AdvancePayload = {
  id: string;
  /** The status the driver saw when tapping; guards against double taps. */
  from: AssignmentStatusValue;
  /** The status in the schedule data, used while the job has no history. */
  dataStatus: AssignmentStatusValue;
  at: string;
};

export const statusSlice = createSlice({
  name: 'status',
  initialState,
  reducers: {
    statusAdvanced: {
      reducer(state, action: PayloadAction<AdvancePayload>) {
        const { id, from, dataStatus, at } = action.payload;
        const next = advance(state.byId[id] ?? [], dataStatus, from, at);
        if (next) state.byId[id] = next;
      },
      prepare: (payload: Omit<AdvancePayload, 'at'>) => ({
        payload: { ...payload, at: new Date().toISOString() },
      }),
    },
    /** Undoes `status` only if it is still the job's last step. */
    statusUndone(state, action: PayloadAction<{ id: string; status: AssignmentStatusValue }>) {
      const { id, status } = action.payload;
      const history = state.byId[id] ?? [];
      if (history.at(-1)?.status !== status) return;
      const rest = undoLast(history);
      if (rest.length > 0) state.byId[id] = rest;
      else delete state.byId[id];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(stateRehydrated, (state, action) => action.payload.status ?? state)
      .addCase(appReset, () => initialState);
  },
});

export const { statusAdvanced, statusUndone } = statusSlice.actions;

type WithStatus = { status: StatusState };

const EMPTY_HISTORY: readonly HistoryEntry[] = [];

const selectById = (state: WithStatus) => state.status.byId;

/** Current status per job id, in the shape the assignments feature reads. */
export const selectStatusLookup = createSelector([selectById], (byId): StatusLookup =>
  Object.fromEntries(
    Object.entries(byId).map(([id, history]) => [
      id,
      // A stored history is never empty, so the fallback is never used.
      currentStatus(history, AssignmentStatus.notStarted),
    ]),
  ),
);

export const selectHistory = (state: WithStatus, id: string): readonly HistoryEntry[] =>
  state.status.byId[id] ?? EMPTY_HISTORY;
