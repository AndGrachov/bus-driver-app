/**
 * The latest "running late" report per job, persisted so it is still shown
 * after a restart. Only the latest counts: a new report replaces the old one.
 */
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import type { DelayReport } from '../lib/delays';

import { appReset, stateRehydrated } from '@/store/actions';

const delayReportSchema = z.object({
  minutes: z.number().int().positive(),
  at: z.iso.datetime(),
  revision: z.number().int().positive(),
});

export const delaysStateSchema = z.object({
  byId: z.record(z.string(), delayReportSchema),
});

export type DelaysState = z.infer<typeof delaysStateSchema>;

const initialState: DelaysState = { byId: {} };

export const delaysSlice = createSlice({
  name: 'delays',
  initialState,
  reducers: {
    delayReported: {
      reducer(state, action: PayloadAction<{ id: string } & DelayReport>) {
        const { id, minutes, at, revision } = action.payload;
        state.byId[id] = { minutes, at, revision };
      },
      prepare: (payload: { id: string; minutes: number; revision: number }) => ({
        payload: { ...payload, at: new Date().toISOString() },
      }),
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(stateRehydrated, (state, action) => action.payload.delays ?? state)
      .addCase(appReset, () => initialState);
  },
});

export const { delayReported } = delaysSlice.actions;

type WithDelays = { delays: DelaysState };

export const selectDelayReport = (state: WithDelays, id: string): DelayReport | null =>
  state.delays.byId[id] ?? null;
