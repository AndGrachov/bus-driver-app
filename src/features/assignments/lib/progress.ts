/**
 * Maps a status onto the 5-step progress bar: which segments are done, which
 * one is current, and the "step 2 of 5" numbers.
 */
import {
  AssignmentStatus,
  type AssignmentStatusValue,
  STATUS_FLOW,
} from '../model/constants';

export const SegmentState = { done: 'done', current: 'current', todo: 'todo' } as const;
export type SegmentStateValue = (typeof SegmentState)[keyof typeof SegmentState];

export type Progress = {
  segments: SegmentStateValue[];
  /** 1-based step in the flow; 0 when the status is outside it (cancelled). */
  step: number;
  total: number;
};

export function progressOf(status: AssignmentStatusValue): Progress {
  const total = STATUS_FLOW.length;
  const index = STATUS_FLOW.findIndex((s) => s === status);
  const completed = status === AssignmentStatus.completed;
  const segments = STATUS_FLOW.map((_, i): SegmentStateValue => {
    // "Not started" has nothing done or underway yet; "completed" fills the bar.
    if (completed || i < index) return SegmentState.done;
    if (i === index && status !== AssignmentStatus.notStarted) return SegmentState.current;
    return SegmentState.todo;
  });
  return { segments, step: index + 1, total };
}

/** "step 2 of 5" — only for statuses in the middle of the flow. */
export function stepLabel(status: AssignmentStatusValue): string | null {
  if (status === AssignmentStatus.notStarted || status === AssignmentStatus.completed) return null;
  const { step, total } = progressOf(status);
  return step > 0 ? `step ${step} of ${total}` : null;
}
