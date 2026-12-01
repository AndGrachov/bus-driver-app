import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  canReportDelay,
  DELAY_OPTIONS,
  delayLabel,
  delayNotice,
  delayReported,
  isReportCurrent,
  selectDelayReport,
} from '../index';

import { AssignmentStatus, replaySchedule } from '@/features/assignments';
import { appReset, hydrateStore, makeStore } from '@/store';

// 09:30 to 13:15 on the seed day.
const job = replaySchedule('2026-12-02', []).schedule.assignments.find((a) => a.id === 'asg-1043')!;
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('delay reports', () => {
  it('offers rough steps, the last one open-ended', () => {
    expect(DELAY_OPTIONS.map(delayLabel)).toEqual([
      'About 5 min',
      'About 10 min',
      'About 15 min',
      '30 min or more',
    ]);
  });

  it('can be reported only until the driver is at the pickup', () => {
    const before = new Date('2026-12-02T08:00:00+01:00');
    expect(canReportDelay(job, AssignmentStatus.notStarted, before)).toBe(true);
    expect(canReportDelay(job, AssignmentStatus.onTheWay, before)).toBe(true);
    expect(canReportDelay(job, AssignmentStatus.arrivedAtPickup, before)).toBe(false);
    expect(canReportDelay(job, AssignmentStatus.cancelled, before)).toBe(false);
  });

  it('opens only a few hours before the pickup', () => {
    const tooEarly = new Date('2026-12-02T06:00:00+01:00');
    expect(canReportDelay(job, AssignmentStatus.notStarted, tooEarly)).toBe(false);
  });

  it('goes stale once dispatch changes the job', () => {
    const report = {
      minutes: 10,
      at: '2026-12-02T07:00:00.000Z',
      revision: job.revision,
    };
    expect(isReportCurrent(report, job)).toBe(true);
    expect(isReportCurrent(report, { ...job, revision: job.revision + 1 })).toBe(false);
  });

  it('is not offered for a job whose end time has passed', () => {
    const after = new Date('2026-12-02T14:00:00+01:00');
    expect(canReportDelay(job, AssignmentStatus.notStarted, after)).toBe(false);
  });

  it('confirms what dispatch was told, in the operator zone', () => {
    expect(delayNotice({ minutes: 10, at: '2026-12-02T04:12:00.000Z', revision: 1 }, 60)).toBe(
      "Dispatch knows you're about 10 min late (told at 05:12).",
    );
  });
});

describe('delay reports in the store', () => {
  beforeEach(() => AsyncStorage.clear());

  it('keeps only the latest report per job', () => {
    const store = makeStore();
    store.dispatch(delayReported({ id: 'asg-1', minutes: 5, revision: 1 }));
    store.dispatch(delayReported({ id: 'asg-1', minutes: 15, revision: 2 }));
    expect(selectDelayReport(store.getState(), 'asg-1')).toMatchObject({ minutes: 15, revision: 2 });
    store.dispatch(appReset());
    expect(selectDelayReport(store.getState(), 'asg-1')).toBeNull();
  });

  it('survives a restart', async () => {
    const first = makeStore();
    await first.dispatch(hydrateStore());
    first.dispatch(delayReported({ id: 'asg-1', minutes: 10, revision: 1 }));
    await flush();

    const second = makeStore();
    await second.dispatch(hydrateStore());
    expect(selectDelayReport(second.getState(), 'asg-1')?.minutes).toBe(10);
  });
});
