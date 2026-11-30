/**
 * Public API of the dispatcher-changes feature: spotting what dispatch changed
 * since the driver last confirmed, flagging it, and the demo control that
 * delivers the next update.
 */
export {
  badgesOf,
  CHANGE_BADGE,
  CHANGE_TITLE,
  ChangeKind,
  diffAssignments,
  fieldChangeAccessibilityLabel,
  pendingChangeOf,
  pendingChanges,
  type ChangeKindValue,
  type FieldChange,
  type PendingChange,
} from './lib/changes';
export {
  changeAcknowledged,
  dispatcherChangesSlice,
  dispatcherChangesStateSchema,
  selectChangeBadges,
  selectPendingChange,
  selectPendingChanges,
  type DispatcherChangesState,
} from './model/slice';
export { useChangeBadges } from './hooks/useChangeBadges';
export { useDispatcherChange, type DispatcherChangeModel } from './hooks/useDispatcherChange';
export {
  useDispatcherSimulation,
  type DispatcherSimulation,
} from './hooks/useDispatcherSimulation';
export { ChangeBanner } from './components/ChangeBanner/ChangeBanner';
