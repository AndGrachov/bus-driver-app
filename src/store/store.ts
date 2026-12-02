/**
 * Store factory. The app creates one store at the root; tests create their own.
 */
import { combineReducers, configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';

import { hydrationSlice } from './hydrationSlice';
import { createPersistenceMiddleware } from './persistence';

import { assignmentsSlice } from '@/features/assignments';
import { authSlice } from '@/features/auth';
import { delaysSlice } from '@/features/delays';
import { dispatcherChangesSlice } from '@/features/dispatcher-changes';
import { settingsSlice } from '@/features/settings';
import { statusSlice } from '@/features/status';

const rootReducer = combineReducers({
  [hydrationSlice.name]: hydrationSlice.reducer,
  [authSlice.name]: authSlice.reducer,
  [assignmentsSlice.name]: assignmentsSlice.reducer,
  [settingsSlice.name]: settingsSlice.reducer,
  [dispatcherChangesSlice.name]: dispatcherChangesSlice.reducer,
  [statusSlice.name]: statusSlice.reducer,
  [delaysSlice.name]: delaysSlice.reducer,
});

export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().prepend(createPersistenceMiddleware()),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore['dispatch'];
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>;
