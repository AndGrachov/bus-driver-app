import seed from '../data/schedule.json';
import {
  AssignmentStatus,
  buildItinerary,
  detailsSubtitle,
  loadLabel,
  MapsProvider,
  mapsUrl,
  NavigationTarget,
  navigationTargetOf,
  parseSchedule,
  placeFor,
  SEED_ANCHOR_DAY,
  seatsFreeLabel,
  StopKind,
  stopAccessibilityLabel,
  telUrl,
  type Assignment,
} from '../index';

const { assignments } = parseSchedule(seed);
const byId = (id: string): Assignment => {
  const found = assignments.find((a) => a.id === id);
  if (!found) throw new Error(`missing ${id}`);
  return found;
};

describe('detailsSubtitle', () => {
  it('names the job type and its day', () => {
    expect(detailsSubtitle(byId('asg-1043'), SEED_ANCHOR_DAY)).toBe('Tour, today');
    expect(detailsSubtitle(byId('asg-1046'), SEED_ANCHOR_DAY)).toBe('Shuttle, tomorrow');
    expect(detailsSubtitle(byId('asg-1048'), SEED_ANCHOR_DAY)).toBe('Shuttle, Saturday 5 December');
  });
});

describe('buildItinerary', () => {
  it('marks the ends and keeps stops in order', () => {
    const items = buildItinerary(byId('asg-1042'));
    expect(items.map((i) => [i.time, i.place, i.kind])).toEqual([
      ['05:20', 'Central Bus Station', StopKind.first],
      ['05:35', 'Market Square', StopKind.middle],
      ['06:10', 'Northfield Plant', StopKind.last],
    ]);
  });

  it('adds +1 to stops after midnight', () => {
    const items = buildItinerary(byId('asg-1045')).map((i) => [i.time, i.dayMark]);
    expect(items[0]).toEqual(['23:40', null]);
    expect(items.at(-1)).toEqual(['00:50', '+1']);
    const last = buildItinerary(byId('asg-1045')).at(-1)!;
    expect(stopAccessibilityLabel(last)).toBe('00:50, next day, Park Hotel');
  });

  it('marks the first stop +1 when it is already past midnight', () => {
    const base = byId('asg-1045');
    const late = {
      ...base,
      start: { ...base.start, time: '2026-12-02T23:50:00+01:00' },
      itinerary: [
        { time: '00:10', stop: 'Grand Hotel' },
        { time: '00:50', stop: 'Park Hotel' },
      ],
    };
    expect(buildItinerary(late).map((i) => [i.time, i.dayMark])).toEqual([
      ['00:10', '+1'],
      ['00:50', '+1'],
    ]);
  });

  it('falls back to pickup and drop-off when the itinerary is empty', () => {
    const bare = { ...byId('asg-1045'), itinerary: [] };
    expect(buildItinerary(bare).map((i) => [i.time, i.dayMark, i.kind])).toEqual([
      ['23:40', null, StopKind.first],
      ['00:50', '+1', StopKind.last],
    ]);
  });

  it('keeps keys unique on a round trip', () => {
    const keys = buildItinerary(byId('asg-1047')).map((i) => i.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('navigation', () => {
  it('heads to the pickup until the trip starts, then to the drop-off', () => {
    expect(navigationTargetOf(AssignmentStatus.notStarted)).toBe(NavigationTarget.pickup);
    expect(navigationTargetOf(AssignmentStatus.arrivedAtPickup)).toBe(NavigationTarget.pickup);
    expect(navigationTargetOf(AssignmentStatus.inProgress)).toBe(NavigationTarget.dropOff);
    // A cancelled job has nowhere to go.
    expect(navigationTargetOf(AssignmentStatus.cancelled)).toBeNull();
    expect(placeFor(byId('asg-1042'), NavigationTarget.dropOff)).toBe('Northfield Plant, Gate 2');
  });

  it('builds maps and phone links', () => {
    expect(mapsUrl('Grand Hotel, main door', MapsProvider.apple)).toBe(
      'https://maps.apple.com/?q=Grand%20Hotel%2C%20main%20door',
    );
    expect(mapsUrl('Bay 4', MapsProvider.google)).toBe(
      'https://www.google.com/maps/search/?api=1&query=Bay%204',
    );
    expect(telUrl('+49 30 1234-5600')).toBe('tel:+493012345600');
  });
});

describe('load', () => {
  it('describes passengers and free seats', () => {
    expect(loadLabel(byId('asg-1042'))).toBe('42 passengers, 7 seats free');
    expect(seatsFreeLabel(1)).toBe('1 seat free');
    expect(seatsFreeLabel(0)).toBe('fully booked');
  });
});
