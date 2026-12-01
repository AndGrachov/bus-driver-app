/**
 * Public API of the status feature: the driver's progress through each job,
 * its persisted history, and the controls that advance or undo it.
 */
export {
  ACTION_LABEL,
  advance,
  currentStatus,
  historyRows,
  isOnTheRoad,
  keepsScreenOn,
  needsConfirmation,
  nextStatus,
  ON_THE_ROAD_GRACE_MS,
  STEP_LABEL,
  stepLabel,
  undoLast,
  type HistoryEntry,
  type HistoryRow,
} from './lib/machine';
export {
  selectHistory,
  selectLastStep,
  selectStatusLookup,
  statusAdvanced,
  statusSlice,
  statusStateSchema,
  statusUndone,
  undoWindowClosed,
  type StatusState,
  type TakenStep,
} from './model/slice';
export { UNDO_WINDOW_MS, useStatusControl, type StatusControl } from './hooks/useStatusControl';
export { useStatusHistory } from './hooks/useStatusHistory';
export { useStatusLookup } from './hooks/useStatusLookup';
export { useKeepAwakeOnTheRoad } from './hooks/useKeepAwakeOnTheRoad';
export { StatusHistory } from './components/StatusHistory/StatusHistory';
export { StatusOverlays } from './components/StatusOverlays/StatusOverlays';
