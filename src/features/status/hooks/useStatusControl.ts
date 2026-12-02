/**
 * One status button's behaviour for one job: what it says, what a tap does,
 * the "Complete trip" confirmation, and the 5-second undo after each step.
 *
 * Used once per screen. The undo belongs to the step that was taken, not to
 * the job on screen: after completing the next-up job the card moves on to
 * the following one, and the undo still reverts the job just completed. The
 * step is kept in the store, so it can be undone from whichever screen is
 * open, and only while it is still the job's current status (a reset or a
 * cancellation from dispatch takes the offer away).
 */
import { useEffect, useState } from 'react';

import { ACTION_LABEL, needsConfirmation, nextStatus, stepLabel } from '../lib/machine';
import {
  selectLastStep,
  selectStatusLookup,
  statusAdvanced,
  statusUndone,
  undoWindowClosed,
} from '../model/slice';

import {
  type Assignment,
  AssignmentStatus,
  selectAssignmentById,
  shortPlace,
  statusOf,
} from '@/features/assignments';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { successFeedback, tapFeedback } from '@/shared/lib/haptics';

/** Long enough to notice a mis-tap and reach for "Undo", short enough not to linger. */
export const UNDO_WINDOW_MS = 5_000;

export type StatusControl = {
  /** The primary button, or null when the job has no next step. */
  action: { label: string; onPress: () => void } | null;
  undo: { message: string; onUndo: () => void } | null;
  confirm: {
    visible: boolean;
    title: string;
    body: string;
    onConfirm: () => void;
    onCancel: () => void;
  };
};

export function useStatusControl(assignment: Assignment | null): StatusControl {
  const dispatch = useAppDispatch();
  const lookup = useAppSelector(selectStatusLookup);
  const [confirming, setConfirming] = useState(false);
  const lastStep = useAppSelector(selectLastStep);
  const steppedJob = useAppSelector((state) =>
    lastStep ? selectAssignmentById(state, lastStep.id) : undefined,
  );
  const undoable =
    lastStep !== null &&
    steppedJob !== undefined &&
    statusOf(steppedJob, lookup) === lastStep.status;

  useEffect(() => {
    if (!lastStep) return;
    const left = Date.parse(lastStep.at) + UNDO_WINDOW_MS - Date.now();
    const timer = setTimeout(() => dispatch(undoWindowClosed({ at: lastStep.at })), left);
    return () => clearTimeout(timer);
  }, [lastStep, dispatch]);

  const status = assignment ? statusOf(assignment, lookup) : null;
  const next = status ? nextStatus(status) : null;
  const label = status ? ACTION_LABEL[status] : undefined;

  const commit = () => {
    if (!assignment || !status || !next) return;
    dispatch(statusAdvanced({ id: assignment.id, from: status, dataStatus: assignment.status }));
    if (next === AssignmentStatus.completed) successFeedback();
    else tapFeedback();
  };

  return {
    action:
      assignment && status && label && next
        ? { label, onPress: () => (needsConfirmation(status) ? setConfirming(true) : commit()) }
        : null,
    undo:
      lastStep && undoable
        ? {
            message: stepLabel(lastStep.status),
            onUndo: () => dispatch(statusUndone({ id: lastStep.id, status: lastStep.status })),
          }
        : null,
    confirm: {
      visible: confirming,
      title: 'Complete this trip?',
      body: assignment
        ? `Confirm that all passengers are off at ${shortPlace(assignment.end.place)}.`
        : '',
      onConfirm: () => {
        setConfirming(false);
        commit();
      },
      onCancel: () => setConfirming(false),
    },
  };
}
