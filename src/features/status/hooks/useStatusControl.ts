/**
 * One status button's behaviour for one job: what it says, what a tap does,
 * the "Complete trip" confirmation, and the 5-second undo after each step.
 *
 * Used once per screen. The undo belongs to the step that was taken, not to
 * the job on screen: after completing the next-up job the card moves on to
 * the following one, and the undo still reverts the job just completed.
 */
import { useEffect, useState } from 'react';

import { ACTION_LABEL, needsConfirmation, nextStatus, stepLabel } from '../lib/machine';
import { selectStatusLookup, statusAdvanced, statusUndone } from '../model/slice';

import {
  type Assignment,
  AssignmentStatus,
  type AssignmentStatusValue,
  shortPlace,
  statusOf,
} from '@/features/assignments';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { successFeedback, tapFeedback } from '@/shared/lib/haptics';

/** Long enough to notice a mis-tap and reach for "Undo", short enough not to linger. */
export const UNDO_WINDOW_MS = 5_000;

type TakenStep = { id: string; status: AssignmentStatusValue };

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
  const [lastStep, setLastStep] = useState<TakenStep | null>(null);

  useEffect(() => {
    if (!lastStep) return;
    const timer = setTimeout(() => setLastStep(null), UNDO_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [lastStep]);

  const status = assignment ? statusOf(assignment, lookup) : null;
  const next = status ? nextStatus(status) : null;
  const label = status ? ACTION_LABEL[status] : undefined;

  const commit = () => {
    if (!assignment || !status || !next) return;
    dispatch(statusAdvanced({ id: assignment.id, from: status, dataStatus: assignment.status }));
    if (next === AssignmentStatus.completed) successFeedback();
    else tapFeedback();
    // A fresh object each time, so the undo timer restarts on every step.
    setLastStep({ id: assignment.id, status: next });
  };

  return {
    action:
      assignment && status && label && next
        ? { label, onPress: () => (needsConfirmation(status) ? setConfirming(true) : commit()) }
        : null,
    undo: lastStep
      ? {
          message: stepLabel(lastStep.status),
          onUndo: () => {
            dispatch(statusUndone({ id: lastStep.id, status: lastStep.status }));
            setLastStep(null);
          },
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
