import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ChangeKind,
  changeAcknowledged,
  diffAssignments,
  pendingChangeOf,
  pendingChanges,
  selectChangeBadges,
  selectPendingChange,
  selectPendingChanges,
} from '../index';

import {
  type Assignment,
  AssignmentStatus,
  DISPATCHER_UPDATE_COUNT,
  dispatcherUpdateReceived,
  replaySchedule,
  selectAssignmentById,
  selectAssignments,
  statusOf,
} from '@/features/assignments';
import { statusAdvanced } from '@/features/status';
import { appReset, hydrateStore, makeStore } from '@/store';

const TODAY = '2026-12-02';
/** An instant on the seed day, operator clock. */
const at = (clock: string, day = TODAY): string => `${day}T${clock}:00+01:00`;
/** Both demo updates, received in the morning. */
const MORNING = [at('08:00'), at('08:05')];
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const jobIn = (updates: number, id: string, receivedAt = MORNING): Assignment => {
  const found = replaySchedule(TODAY, receivedAt.slice(0, updates)).schedule.assignments.find(
    (a) => a.id === id,
  );
  if (!found) throw new Error(`missing ${id}`);
  return found;
};

type StoreLike = { getState: () => { assignments: { day: string } } };
/** An update arriving at `clock` on the store's own schedule day. */
const receivedAt = (store: StoreLike, clock: string) =>
  dispatcherUpdateReceived(at(clock, store.getState().assignments.day));

describe('dispatcher updates', () => {
  it('change the jobs still ahead when they arrive, and add new ones', () => {
    expect(replaySchedule(TODAY, []).schedule.assignments).toHaveLength(8);
    // At 08:00 the next job is the 09:30 tour: its pickup moves 30 min later.
    const moved = jobIn(1, 'asg-1043');
    expect(moved.start.time).toBe('2026-12-02T10:00:00+01:00');
    expect(moved.end.time).toBe('2026-12-02T13:45:00+01:00');
    expect(moved.itinerary[0]?.time).toBe('10:00');
    expect(moved.passengers).toBe(41);
    expect(moved.revision).toBe(2);
    expect(moved.updatedAt).toBe('2026-12-02T08:00:00+01:00');
    // The one after gets another bus.
    expect(jobIn(1, 'asg-1044').bus.plate).toBe('DEF-318');
    // The second update cancels the third job ahead and adds one.
    expect(replaySchedule(TODAY, MORNING).schedule.assignments).toHaveLength(9);
    expect(jobIn(2, 'asg-1045').status).toBe(AssignmentStatus.cancelled);
  });

  it('never change a job that is already over, whatever the time of day', () => {
    // At 13:35 the 09:30 tour has ended: the update moves the 14:20 shuttle.
    const afternoon = [at('13:35')];
    expect(jobIn(1, 'asg-1043', afternoon).revision).toBe(1);
    expect(jobIn(1, 'asg-1044', afternoon).start.time).toBe('2026-12-02T14:50:00+01:00');
    expect(jobIn(1, 'asg-1045', afternoon).bus.plate).toBe('DEF-318');
  });

  it('move an added job that would already be over to a later day', () => {
    // asg-1049 is authored for 13:30 tomorrow; an update arriving after that moves it on.
    const late = [at('08:00', '2026-12-03'), at('15:00', '2026-12-03')];
    expect(jobIn(2, 'asg-1049', late).start.time).toBe('2026-12-04T13:30:00+01:00');
  });

  it('replay to the same schedule from the saved arrival times', () => {
    expect(replaySchedule(TODAY, MORNING)).toEqual(replaySchedule(TODAY, [...MORNING]));
  });

  it('stops at the last prepared update', () => {
    const store = makeStore();
    for (let i = 0; i <= DISPATCHER_UPDATE_COUNT; i += 1)
      store.dispatch(receivedAt(store, '08:00'));
    expect(store.getState().assignments.receivedAt).toHaveLength(DISPATCHER_UPDATE_COUNT);
  });
});

describe('change diff', () => {
  it('lists what the driver acts on, old and new', () => {
    const changes = diffAssignments(jobIn(0, 'asg-1043'), jobIn(1, 'asg-1043'));
    expect(changes.map((c) => c.key)).toEqual(['pickupTime', 'dropOffTime', 'passengers', 'notes']);
    expect(changes[0]).toEqual({
      key: 'pickupTime',
      label: 'Pickup time',
      before: '09:30',
      after: '10:00',
    });
  });

  it('names the day when a job moves to another one', () => {
    const before = jobIn(0, 'asg-1043');
    const after = {
      ...before,
      start: { ...before.start, time: '2026-12-03T09:30:00+01:00' },
    };
    expect(diffAssignments(before, after)[0]?.after).toBe('09:30, Thursday 3 December');
  });

  it('keeps after-midnight drop-offs readable', () => {
    const before = jobIn(0, 'asg-1045');
    const after = {
      ...before,
      end: { ...before.end, time: '2026-12-03T01:10:00+01:00' },
    };
    expect(diffAssignments(before, after)).toEqual([
      {
        key: 'dropOffTime',
        label: 'Drop-off time',
        before: '00:50 +1',
        after: '01:10 +1',
      },
    ]);
  });
});

describe('pending changes', () => {
  const v1 = jobIn(0, 'asg-1043');
  const v2 = jobIn(1, 'asg-1043');

  it('flags a newer version than the one acknowledged', () => {
    const versions = { fromSeed: true, versions: [v1, v2] };
    expect(pendingChangeOf('asg-1043', versions, undefined)?.kind).toBe(ChangeKind.updated);
    expect(pendingChangeOf('asg-1043', versions, 2)).toBeNull();
  });

  it('treats a job dispatch added as new until seen', () => {
    const added = jobIn(2, 'asg-1049');
    const versions = { fromSeed: false, versions: [added] };
    expect(pendingChangeOf('asg-1049', versions, undefined)).toEqual({
      id: 'asg-1049',
      revision: 1,
      kind: ChangeKind.added,
      changes: [],
    });
    expect(pendingChangeOf('asg-1049', versions, 1)).toBeNull();
  });

  it('calls out a cancellation', () => {
    const versions = {
      fromSeed: true,
      versions: [jobIn(0, 'asg-1045'), jobIn(2, 'asg-1045')],
    };
    expect(pendingChangeOf('asg-1045', versions, undefined)?.kind).toBe(ChangeKind.cancelled);
  });

  it('falls back to the latest older version when the acknowledged one is unknown', () => {
    const versions = { fromSeed: true, versions: [v1, v2] };
    // Saved state says revision 3 was seen; the data only has 1 and 2.
    expect(pendingChangeOf('asg-1043', versions, 3)).toBeNull();
  });

  it('leaves out jobs the driver has completed', () => {
    const versions = { 'asg-1043': { fromSeed: true, versions: [v1, v2] } };
    expect(Object.keys(pendingChanges(versions, {}))).toEqual(['asg-1043']);
    expect(pendingChanges(versions, {}, { 'asg-1043': AssignmentStatus.completed })).toEqual({});
  });

  it('ignores a new revision with nothing the driver acts on', () => {
    const versions = { fromSeed: true, versions: [v1, { ...v1, revision: 2 }] };
    expect(pendingChangeOf('asg-1043', versions, undefined)).toBeNull();
  });
});

describe('dispatcher changes in the store', () => {
  beforeEach(() => AsyncStorage.clear());

  it('flags changed jobs until acknowledged, and again after a later update', () => {
    const store = makeStore();
    expect(selectPendingChanges(store.getState())).toEqual({});

    store.dispatch(receivedAt(store, '08:00'));
    expect(selectChangeBadges(store.getState())).toEqual({
      'asg-1043': 'Changed',
      'asg-1044': 'Changed',
    });

    store.dispatch(changeAcknowledged({ id: 'asg-1043', revision: 2 }));
    store.dispatch(changeAcknowledged({ id: 'asg-1043', revision: 1 })); // late tap on an old banner
    expect(selectPendingChange(store.getState(), 'asg-1043')).toBeNull();

    store.dispatch(receivedAt(store, '08:05'));
    expect(selectChangeBadges(store.getState())).toEqual({
      'asg-1044': 'Changed',
      'asg-1045': 'Changed',
      'asg-1049': 'New',
    });
  });

  it('lets a cancellation override the driver’s own progress', () => {
    const store = makeStore();
    store.dispatch(
      statusAdvanced({
        id: 'asg-1045',
        from: AssignmentStatus.notStarted,
        dataStatus: AssignmentStatus.notStarted,
      }),
    );
    store.dispatch(receivedAt(store, '08:00'));
    store.dispatch(receivedAt(store, '08:05'));
    const job = selectAssignmentById(store.getState(), 'asg-1045');
    expect(job && statusOf(job, { 'asg-1045': AssignmentStatus.onTheWay })).toBe(
      AssignmentStatus.cancelled,
    );
  });

  it('survives a restart: the updated schedule and what was acknowledged', async () => {
    const first = makeStore();
    await first.dispatch(hydrateStore());
    first.dispatch(receivedAt(first, '08:00'));
    first.dispatch(changeAcknowledged({ id: 'asg-1043', revision: 2 }));
    await flush();

    const second = makeStore();
    await second.dispatch(hydrateStore());
    expect(selectAssignments(second.getState())).toEqual(selectAssignments(first.getState()));
    expect(selectChangeBadges(second.getState())).toEqual({
      'asg-1044': 'Changed',
    });
  });

  it('reset returns to the original schedule with nothing flagged', () => {
    const store = makeStore();
    store.dispatch(receivedAt(store, '08:00'));
    store.dispatch(appReset());
    expect(selectAssignments(store.getState())).toHaveLength(8);
    expect(selectPendingChanges(store.getState())).toEqual({});
  });
});
