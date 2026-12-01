import seed from '../data/schedule.json';
import {
  AssignmentStatus,
  buildScheduleView,
  crossesMidnightLabel,
  EARLIER_TODAY_TITLE,
  endClockLabel,
  formatDuration,
  LATER_TODAY_TITLE,
  metaLabel,
  nextUpLabel,
  parseSchedule,
  passengersLabel,
  progressOf,
  routeLabel,
  NOT_REPORTED_LABEL,
  rowAccessibilityLabel,
  rowStatusLabel,
  SEED_ANCHOR_DAY,
  SegmentState,
  shortPlace,
  stepLabel,
  type Assignment,
  type StatusLookup,
} from '../index';

const { assignments } = parseSchedule(seed);
const TODAY = SEED_ANCHOR_DAY; // 2026-12-02, operator offset +01:00
const at = (localClock: string): Date => new Date(`${TODAY}T${localClock}:00+01:00`);
const byId = (id: string): Assignment => {
  const found = assignments.find((a) => a.id === id);
  if (!found) throw new Error(`missing ${id}`);
  return found;
};
const ids = (items: readonly Assignment[]): string[] => items.map((a) => a.id);
const allCompleted = (...list: string[]): StatusLookup =>
  Object.fromEntries(list.map((id) => [id, AssignmentStatus.completed]));

describe('buildScheduleView', () => {
  it('pulls the next job out of the list and calls the rest of today "Later today"', () => {
    const view = buildScheduleView(assignments, at('04:55'), TODAY);
    expect(view.nextUp?.id).toBe('asg-1042');
    expect(view.sections.map((s) => s.title)).toEqual([
      LATER_TODAY_TITLE,
      'Tomorrow',
      'Saturday 5 December',
    ]);
    // Yesterday's finished after-midnight job is gone; the next-up job isn't repeated.
    expect(ids(view.sections[0]!.data)).toEqual(['asg-1043', 'asg-1044', 'asg-1045']);
    expect(view.isEmpty).toBe(false);
  });

  it('lists finished jobs under "Earlier today", after what is still ahead', () => {
    const view = buildScheduleView(assignments, at('07:00'), TODAY, allCompleted('asg-1042'));
    expect(view.nextUp?.id).toBe('asg-1043');
    expect(view.sections.slice(0, 2).map((s) => [s.title, ids(s.data)])).toEqual([
      [LATER_TODAY_TITLE, ['asg-1044', 'asg-1045']],
      [EARLIER_TODAY_TITLE, ['asg-1042']],
    ]);
  });

  it('never lists a job missed this morning as "Later today"', () => {
    // 13:35: the 05:20 and 09:30 jobs ended without being started.
    const view = buildScheduleView(assignments, at('13:35'), TODAY, allCompleted('asg-1043'));
    expect(view.nextUp?.id).toBe('asg-1044');
    expect(view.sections.slice(0, 2).map((s) => [s.title, ids(s.data)])).toEqual([
      [LATER_TODAY_TITLE, ['asg-1045']],
      // Missed first (they need a call), then the finished one.
      [EARLIER_TODAY_TITLE, ['asg-1042', 'asg-1043']],
    ]);
    expect(new Set(view.sections.map((s) => s.key)).size).toBe(view.sections.length);
  });

  it('titles today\'s jobs plain "Today" when the current job is on another day', () => {
    // The driver started tomorrow's first job early: it is the card, today's jobs follow.
    const statuses = { 'asg-1046': AssignmentStatus.onTheWay };
    const view = buildScheduleView(assignments, at('08:00'), TODAY, statuses);
    expect(view.nextUp?.id).toBe('asg-1046');
    expect(view.sections[0]?.title).toBe('Today');
    expect(ids(view.sections[0]!.data)).toEqual(['asg-1043', 'asg-1044', 'asg-1045']);
  });

  it('shows only "Earlier today" for today once the next job is on a later day', () => {
    const statuses = allCompleted('asg-1042', 'asg-1043', 'asg-1044', 'asg-1045');
    const view = buildScheduleView(assignments, at('20:00'), TODAY, statuses);
    expect(view.nextUp?.id).toBe('asg-1046');
    expect(view.sections.map((s) => s.title)).toEqual([
      EARLIER_TODAY_TITLE,
      'Tomorrow',
      'Saturday 5 December',
    ]);
  });

  it('reports an empty schedule', () => {
    const view = buildScheduleView([], at('08:00'), TODAY);
    expect(view).toEqual({ nextUp: null, sections: [], isEmpty: true });
  });

  it('is not empty when every job is done — finished jobs still show', () => {
    const today = assignments.filter((a) => a.start.time.startsWith(TODAY));
    const statuses = allCompleted(...ids(today));
    const view = buildScheduleView(today, at('23:59'), TODAY, statuses);
    expect(view.nextUp).toBeNull();
    expect(view.isEmpty).toBe(false);
  });
});

describe('nextUpLabel', () => {
  const job = byId('asg-1042'); // starts 05:20 today

  it('counts down in minutes and hours', () => {
    expect(nextUpLabel(job, at('04:55'), TODAY)).toBe('Next up in 25 min');
    expect(nextUpLabel(job, at('02:15'), TODAY)).toBe('Next up in 3 h 5 min');
    expect(nextUpLabel(job, at('05:20'), TODAY)).toBe('Next up, starts now');
  });

  it('says plainly when a start was missed', () => {
    expect(nextUpLabel(job, at('05:30'), TODAY)).toBe('Next up, was due 10 min ago');
  });

  it('names the day for jobs on later days', () => {
    expect(nextUpLabel(byId('asg-1046'), at('20:00'), TODAY)).toBe('Next up tomorrow');
    expect(nextUpLabel(byId('asg-1048'), at('20:00'), TODAY)).toBe(
      'Next up on Saturday 5 December',
    );
  });

  it('counts down to a job just after midnight instead of saying "tomorrow"', () => {
    const base = byId('asg-1046');
    const soon = {
      ...base,
      start: { ...base.start, time: '2026-12-03T00:30:00+01:00' },
      end: { ...base.end, time: '2026-12-03T01:20:00+01:00' },
    };
    expect(nextUpLabel(soon, at('23:50'), TODAY)).toBe('Next up in 40 min');
  });

  it('calls a started job the current one', () => {
    const statuses = { 'asg-1042': AssignmentStatus.onTheWay };
    expect(nextUpLabel(job, at('05:10'), TODAY, statuses)).toBe('Your current job');
  });
});

describe('row texts', () => {
  it('formats durations', () => {
    expect(formatDuration(25)).toBe('25 min');
    expect(formatDuration(60)).toBe('1 h');
    expect(formatDuration(125)).toBe('2 h 5 min');
  });

  it('shortens places and routes', () => {
    expect(shortPlace('Central Bus Station, Bay 4')).toBe('Central Bus Station');
    expect(shortPlace('City hotels (3 drop-offs)')).toBe('City hotels (3 drop-offs)');
    expect(routeLabel(byId('asg-1042'))).toBe('Central Bus Station to Northfield Plant');
    expect(routeLabel(byId('asg-1047'))).toBe('Round trip from Central Bus Station');
  });

  it('marks after-midnight ends with +1', () => {
    expect(endClockLabel(byId('asg-1045'))).toBe('00:50 +1');
    expect(crossesMidnightLabel(byId('asg-1045'))).toBe('ends 00:50 +1');
    expect(endClockLabel(byId('asg-1043'))).toBe('13:15');
    expect(crossesMidnightLabel(byId('asg-1043'))).toBeNull();
  });

  it('builds meta and accessibility labels', () => {
    expect(passengersLabel(1)).toBe('1 passenger');
    expect(metaLabel(byId('asg-1042'))).toBe('Shuttle, 42 passengers');
    expect(rowAccessibilityLabel(byId('asg-1045'), AssignmentStatus.notStarted, at('08:00'))).toBe(
      '23:40, ends 00:50 +1, Airport to City hotels (3 drop-offs), Tour, 44 passengers',
    );
    expect(
      rowAccessibilityLabel(byId('asg-1042'), AssignmentStatus.completed, at('08:00')),
    ).toMatch(/, Done$/);
  });

  it('flags a job that ended without being started', () => {
    const job = byId('asg-1042'); // 05:20–06:10
    expect(rowStatusLabel(job, AssignmentStatus.notStarted, at('05:00'))).toBeNull();
    expect(rowStatusLabel(job, AssignmentStatus.notStarted, at('06:30'))).toBe(NOT_REPORTED_LABEL);
    expect(rowStatusLabel(job, AssignmentStatus.completed, at('06:30'))).toBe('Done');
    expect(rowStatusLabel(job, AssignmentStatus.onTheWay, at('06:30'))).toBe('On the way');
  });
});

describe('progressOf', () => {
  it('leaves the bar empty before the start', () => {
    expect(progressOf(AssignmentStatus.notStarted).segments).toEqual(
      Array(5).fill(SegmentState.todo),
    );
    expect(stepLabel(AssignmentStatus.notStarted)).toBeNull();
  });

  it('marks done and current steps along the way', () => {
    const { segments, step, total } = progressOf(AssignmentStatus.onTheWay);
    expect(segments).toEqual([
      SegmentState.done,
      SegmentState.current,
      SegmentState.todo,
      SegmentState.todo,
      SegmentState.todo,
    ]);
    expect([step, total]).toEqual([2, 5]);
    expect(stepLabel(AssignmentStatus.onTheWay)).toBe('step 2 of 5');
  });

  it('fills the bar when completed', () => {
    expect(progressOf(AssignmentStatus.completed).segments).toEqual(
      Array(5).fill(SegmentState.done),
    );
  });
});
