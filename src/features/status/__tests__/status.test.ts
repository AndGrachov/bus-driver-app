import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ACTION_LABEL,
  advance,
  historyRows,
  isOnTheRoad,
  needsConfirmation,
  nextStatus,
  selectHistory,
  selectLastStep,
  selectStatusLookup,
  statusAdvanced,
  statusUndone,
  undoLast,
  undoWindowClosed,
  type HistoryEntry,
} from '../index';

import { AssignmentStatus, STATUS_FLOW } from '@/features/assignments';
import { appReset, hydrateStore, makeStore } from '@/store';

const { notStarted, onTheWay, arrivedAtPickup, inProgress, completed, cancelled } =
  AssignmentStatus;
const AT = '2026-12-02T08:12:00.000Z';
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('status machine', () => {
  it('walks the flow in order and stops at the end', () => {
    expect(STATUS_FLOW.map(nextStatus)).toEqual([
      onTheWay,
      arrivedAtPickup,
      inProgress,
      completed,
      null,
    ]);
    expect(nextStatus(cancelled)).toBeNull();
  });

  it('names the next action for every step that has one', () => {
    expect(ACTION_LABEL[notStarted]).toBe('I’m on my way');
    expect(ACTION_LABEL[inProgress]).toBe('Complete trip');
    expect(ACTION_LABEL[completed]).toBeUndefined();
  });

  it('asks for confirmation only before completing', () => {
    expect(STATUS_FLOW.filter(needsConfirmation)).toEqual([inProgress]);
  });

  it('records a step with its time', () => {
    expect(advance([], notStarted, notStarted, AT)).toEqual([{ status: onTheWay, at: AT }]);
  });

  it('ignores a tap made from a stale status', () => {
    const history: HistoryEntry[] = [{ status: onTheWay, at: AT }];
    expect(advance(history, notStarted, notStarted, AT)).toBeNull();
    expect(advance([], completed, completed, AT)).toBeNull();
  });

  it('lets a cancellation from dispatch win over recorded steps', () => {
    const history: HistoryEntry[] = [{ status: onTheWay, at: AT }];
    expect(advance(history, cancelled, onTheWay, AT)).toBeNull();
  });

  it('knows when the driver is on the road', () => {
    expect([...STATUS_FLOW, cancelled].filter(isOnTheRoad)).toEqual([
      onTheWay,
      arrivedAtPickup,
      inProgress,
    ]);
  });

    it('undoes the last step only', () => {
    const history: HistoryEntry[] = [
      { status: onTheWay, at: AT },
      { status: arrivedAtPickup, at: AT },
    ];
    expect(undoLast(history)).toEqual([{ status: onTheWay, at: AT }]);
  });

  it('shows history times in the operator zone', () => {
    expect(historyRows([{ status: onTheWay, at: AT }], 60)).toEqual([
      { key: `${onTheWay}-${AT}`, label: 'On the way', time: '09:12' },
    ]);
  });
});

describe('status slice', () => {
  const advanceFrom = (from: (typeof STATUS_FLOW)[number]) =>
    statusAdvanced({ id: 'asg-1', from, dataStatus: notStarted });

  it('advances, ignores a double tap and exposes the current status', () => {
    const store = makeStore();
    store.dispatch(advanceFrom(notStarted));
    store.dispatch(advanceFrom(notStarted)); // double tap
    expect(selectHistory(store.getState(), 'asg-1').map((e) => e.status)).toEqual([onTheWay]);
    expect(selectStatusLookup(store.getState())).toEqual({ 'asg-1': onTheWay });
  });

  it('undoes only the step it was shown for', () => {
    const store = makeStore();
    store.dispatch(advanceFrom(notStarted));
    store.dispatch(advanceFrom(onTheWay));
    store.dispatch(statusUndone({ id: 'asg-1', status: onTheWay })); // stale undo
    expect(selectStatusLookup(store.getState())['asg-1']).toBe(arrivedAtPickup);
    store.dispatch(statusUndone({ id: 'asg-1', status: arrivedAtPickup }));
    store.dispatch(statusUndone({ id: 'asg-1', status: onTheWay }));
    expect(selectStatusLookup(store.getState())).toEqual({});
  });

  it('clears on reset', () => {
    const store = makeStore();
    store.dispatch(advanceFrom(notStarted));
    store.dispatch(appReset());
    expect(selectStatusLookup(store.getState())).toEqual({});
    expect(selectLastStep(store.getState())).toBeNull();
  });

  it('keeps the last step for undo, shared by every screen, until its window closes', () => {
    const store = makeStore();
    store.dispatch(advanceFrom(notStarted));
    const step = selectLastStep(store.getState());
    expect(step).toMatchObject({ id: 'asg-1', status: onTheWay });

    store.dispatch(undoWindowClosed({ at: 'an older step' }));
    expect(selectLastStep(store.getState())).toEqual(step);
    store.dispatch(undoWindowClosed({ at: step!.at }));
    expect(selectLastStep(store.getState())).toBeNull();
  });

  it('forgets the step once it is undone, and never saves it', async () => {
    await AsyncStorage.clear();
    const first = makeStore();
    await first.dispatch(hydrateStore());
    first.dispatch(advanceFrom(notStarted));
    await flush();
    const second = makeStore();
    await second.dispatch(hydrateStore());
    expect(selectLastStep(second.getState())).toBeNull();

    first.dispatch(statusUndone({ id: 'asg-1', status: onTheWay }));
    expect(selectLastStep(first.getState())).toBeNull();
  });
});

describe('status persistence', () => {
  beforeEach(() => AsyncStorage.clear());

  it('survives an app restart', async () => {
    const first = makeStore();
    await first.dispatch(hydrateStore());
    first.dispatch(statusAdvanced({ id: 'asg-1', from: notStarted, dataStatus: notStarted }));
    first.dispatch(statusAdvanced({ id: 'asg-1', from: onTheWay, dataStatus: notStarted }));
    await flush();

    const second = makeStore();
    await second.dispatch(hydrateStore());
    expect(selectStatusLookup(second.getState())).toEqual({ 'asg-1': arrivedAtPickup });
    expect(selectHistory(second.getState(), 'asg-1')).toHaveLength(2);
  });
});
