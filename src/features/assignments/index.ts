/**
 * Public API of the assignments feature. Other features and routes import
 * from here only, never from internal folders.
 */
export {
  AssignmentStatus,
  AssignmentType,
  FINISHED_STATUSES,
  STATUS_FLOW,
  type AssignmentStatusValue,
  type AssignmentTypeValue,
} from './model/constants';
export { STATUS_LABEL, TYPE_LABEL } from './model/labels';
export {
  assignmentSchema,
  dispatcherUpdateSchema,
  jobChangeSchema,
  scheduleSchema,
  type Assignment,
  type DispatcherUpdate,
  type JobChange,
  type PlaceTime,
  type Schedule,
  type Stop,
} from './model/schema';
export {
  assignmentsSlice,
  assignmentsStateSchema,
  dispatcherUpdateReceived,
  selectAssignmentById,
  selectAssignments,
  selectAssignmentVersions,
  selectDispatcher,
  selectDispatcherUpdates,
  selectOperatorOffset,
  selectSchedule,
  type AssignmentsState,
} from './model/slice';
export {
  findNextUp,
  groupByDay,
  statusOf,
  type BadgeLookup,
  type DaySection,
  type StatusLookup,
} from './lib/grouping';
export {
  buildScheduleView,
  crossesMidnightLabel,
  endClockLabel,
  formatDuration,
  isUnreported,
  EARLIER_TODAY_TITLE,
  LATER_TODAY_TITLE,
  metaLabel,
  nextUpLabel,
  NOT_REPORTED_LABEL,
  OPEN_DETAILS_HINT,
  passengersLabel,
  routeLabel,
  rowAccessibilityLabel,
  rowStatusLabel,
  shortPlace,
  type ScheduleSection,
  type ScheduleView,
} from './lib/presentation';
export {
  buildItinerary,
  detailsSubtitle,
  loadLabel,
  MapsProvider,
  mapsUrl,
  NAVIGATE_LABEL,
  NavigationTarget,
  navigationTargetOf,
  placeFor,
  seatsFreeLabel,
  StopKind,
  stopAccessibilityLabel,
  telUrl,
  type ItineraryItem,
} from './lib/details';
export { progressOf, SegmentState, stepLabel, type Progress } from './lib/progress';
export {
  applyJobChange,
  applyVersions,
  DISPATCHER_UPDATE_COUNT,
  isScheduleOver,
  loadSeedSchedule,
  operatorOffsetMinutes,
  parseDispatcherUpdates,
  parseSchedule,
  rebaseSchedule,
  replaySchedule,
  resolveUpdate,
  SEED_ANCHOR_DAY,
  type AssignmentVersions,
  type ReplayedSchedule,
} from './lib/schedule';
export { endDayOffset, freeSeats, isFinished, withDayOffsets, type TimedStop } from './lib/timing';
export {
  useAssignmentList,
  type AssignmentItem,
  type AssignmentListModel,
  type AssignmentListSection,
  type NextUp,
} from './hooks/useAssignmentList';
export { useAssignmentDetails, type AssignmentDetailsModel } from './hooks/useAssignmentDetails';
export { AssignmentDetails } from './components/AssignmentDetails/AssignmentDetails';
export { AssignmentMissing } from './components/AssignmentMissing/AssignmentMissing';
export { AssignmentList } from './components/AssignmentList/AssignmentList';
export { StatusProgress } from './components/StatusProgress/StatusProgress';
