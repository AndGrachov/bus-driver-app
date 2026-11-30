/**
 * Public API of the status feature: the driver's progress through each job,
 * its persisted history, and the controls that advance or undo it.
 */
export {
  ACTION_LABEL,
  advance,
  currentStatus,
  historyRows,
  needsConfirmation,
  nextStatus,
  STEP_LABEL,
  stepLabel,
  undoLast,
  type HistoryEntry,
  type HistoryRow,
} from './lib/machine';
export {
  selectHistory,
  selectStatusLookup,
  statusAdvanced,
  statusSlice,
  statusStateSchema,
  statusUndone,
  type StatusState,
} from './model/slice';
export { UNDO_WINDOW_MS, useStatusControl, type StatusControl } from './hooks/useStatusControl';
export { useStatusHistory } from './hooks/useStatusHistory';
export { useStatusLookup } from './hooks/useStatusLookup';
export { StatusHistory } from './components/StatusHistory/StatusHistory';
export { StatusOverlays } from './components/StatusOverlays/StatusOverlays';
