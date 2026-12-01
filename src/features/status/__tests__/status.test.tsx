import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Provider } from 'react-redux';

import {
  ACTION_LABEL,
  advance,
  historyRows,
  isOnTheRoad,
  keepsScreenOn,
  ON_THE_ROAD_GRACE_MS,
  needsConfirmation,
  nextStatus,
  selectHistory,
  selectLastStep,
  selectStatusLookup,
  statusAdvanced,
  statusUndone,
  undoLast,
  undoWindowClosed,
  useKeepAwakeOnTheRoad,
  useStatusControl,
  type HistoryEntry,
} from '../index';

import {
  AssignmentStatus,
  dispatcherUpdateReceived,
  selectAssignmentById,
  STATUS_FLOW,
} from '@/features/assignments';
import { appReset, hydrateStore, makeStore } from '@/store';

jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));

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

  it('keeps the screen on only while on the road, and not long past the end', () => {
    const end = '2026-12-02T15:10:00+01:00';
    const at = (iso: string) => Date.parse(iso);
    expect(keepsScreenOn(onTheWay, end, at('2026-12-02T15:00:00+01:00'))).toBe(true);
    expect(keepsScreenOn(notStarted, end, at('2026-12-02T15:00:00+01:00'))).toBe(false);
    // A trip left "in progress" stops holding the screen an hour after its end.
    expect(keepsScreenOn(inProgress, end, at(end) + ON_THE_ROAD_GRACE_MS - 1)).toBe(true);
    expect(keepsScreenOn(inProgress, end, at(end) + ON_THE_ROAD_GRACE_MS)).toBe(false);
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

describe('status button', () => {
  beforeEach(() => AsyncStorage.clear());

  const setup = async () => {
    const store = makeStore();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );
    const hook = await renderHook(
      () => useStatusControl(selectAssignmentById(store.getState(), 'asg-1045') ?? null),
      { wrapper },
    );
    return { store, hook };
  };

  it('offers undo after a step, and takes it away when dispatch cancels the job', async () => {
    const { store, hook } = await setup();
    await act(() => hook.result.current.action?.onPress());
    expect(hook.result.current.undo?.message).toBe('On the way');

    // Both demo updates in the morning: the second cancels asg-1045.
    const day = store.getState().assignments.day;
    await act(() => {
      store.dispatch(dispatcherUpdateReceived(`${day}T08:00:00+01:00`));
      store.dispatch(dispatcherUpdateReceived(`${day}T08:05:00+01:00`));
    });
    expect(hook.result.current.undo).toBeNull();
  });

  it('takes undo away after a reset', async () => {
    const { store, hook } = await setup();
    await act(() => hook.result.current.action?.onPress());
    await act(() => {
      store.dispatch(appReset());
    });
    expect(hook.result.current.undo).toBeNull();
  });
});

describe('screen kept on', () => {
  it('turns on when a job goes on the road and off when it is completed', async () => {
    const store = makeStore();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );
    await renderHook(() => useKeepAwakeOnTheRoad(), { wrapper });
    expect(activateKeepAwakeAsync).not.toHaveBeenCalled();

    // asg-1045 ends after midnight tonight, so it is not past its end yet.
    const step = (from: (typeof STATUS_FLOW)[number]) =>
      statusAdvanced({ id: 'asg-1045', from, dataStatus: notStarted });
    await act(() => {
      store.dispatch(step(notStarted));
    });
    expect(activateKeepAwakeAsync).toHaveBeenCalledTimes(1);

    await act(() => {
      store.dispatch(step(onTheWay));
      store.dispatch(step(arrivedAtPickup));
      store.dispatch(step(inProgress));
    });
    expect(deactivateKeepAwake).toHaveBeenCalledTimes(1);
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
