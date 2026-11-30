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
  scheduleSchema,
  type Assignment,
  type PlaceTime,
  type Schedule,
  type Stop,
} from './model/schema';
export {
  assignmentsSlice,
  scheduleReplaced,
  selectAssignments,
  selectOperatorOffset,
  selectSchedule,
  type AssignmentsState,
} from './model/slice';
export {
  findNextUp,
  groupByDay,
  statusOf,
  type DaySection,
  type StatusLookup,
} from './lib/grouping';
export {
  buildScheduleView,
  crossesMidnightLabel,
  endClockLabel,
  formatDuration,
  isUnreported,
  LATER_TODAY_TITLE,
  metaLabel,
  nextUpLabel,
  NOT_REPORTED_LABEL,
  passengersLabel,
  routeLabel,
  rowAccessibilityLabel,
  rowStatusLabel,
  shortPlace,
  type ScheduleView,
} from './lib/presentation';
export { progressOf, SegmentState, stepLabel, type Progress } from './lib/progress';
export {
  loadSeedSchedule,
  operatorOffsetMinutes,
  parseSchedule,
  rebaseSchedule,
  SEED_ANCHOR_DAY,
} from './lib/schedule';
export { endDayOffset, freeSeats, isFinished, withDayOffsets, type TimedStop } from './lib/timing';
export {
  useAssignmentList,
  type AssignmentItem,
  type AssignmentListModel,
  type AssignmentListSection,
  type NextUp,
} from './hooks/useAssignmentList';
export { AssignmentList, ListCopy } from './components/AssignmentList/AssignmentList';
export { StatusProgress } from './components/StatusProgress/StatusProgress';
