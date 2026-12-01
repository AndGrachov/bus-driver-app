import AsyncStorage from '@react-native-async-storage/async-storage';

import { PERSIST_VERSION, STORAGE_KEY } from '../persistence';
import { hydrateStore, makeStore, resetAppData, selectIsHydrated } from '../index';

import { dispatcherUpdateReceived } from '@/features/assignments';
import { selectThemeMode, themeModeChanged } from '@/features/settings';
import { addDays, todayKey } from '@/shared/lib/time';
import { ThemeModes } from '@/shared/theme/theme';

/** The demo data's operator offset (+01:00). */
const OPERATOR_OFFSET = 60;

const SESSION = {
  driverId: 'drv-014',
  driverName: 'Test Driver',
  identifier: 'driver@depot.test',
  signedInAt: '2026-12-02T05:00:00.000Z',
};

/** Lets the listener middleware finish its async write. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const saved = async () => JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? 'null');

const save = (value: unknown) => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});


describe('persistence', () => {
  it('starts with defaults when nothing is saved', async () => {
    const store = makeStore();
    await store.dispatch(hydrateStore());
    expect(selectIsHydrated(store.getState())).toBe(true);
    expect(selectThemeMode(store.getState())).toBe(ThemeModes.system);
  });

  it('saves a change and restores it in a new session', async () => {
    const first = makeStore();
    await first.dispatch(hydrateStore());
    first.dispatch(themeModeChanged(ThemeModes.light));
    await flush();
    expect(await saved()).toEqual({
      version: PERSIST_VERSION,
      state: {
        assignments: {
          day: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
          receivedAt: [],
        },
        auth: { session: null },
        delays: { byId: {} },
        dispatcherChanges: { acknowledged: {} },
        settings: { themeMode: ThemeModes.light },
        status: { byId: {} },
      },
    });

    const second = makeStore();
    await second.dispatch(hydrateStore());
    expect(selectThemeMode(second.getState())).toBe(ThemeModes.light);
  });

  it('does not overwrite saved data before hydration finishes', async () => {
    await save({ version: PERSIST_VERSION, state: { settings: { themeMode: ThemeModes.dark } } });
    const store = makeStore();
    store.dispatch(themeModeChanged(ThemeModes.light));
    await flush();
    expect((await saved()).state.settings.themeMode).toBe(ThemeModes.dark);
  });

  it('falls back to defaults for corrupted JSON, an old version or a broken slice', async () => {
    for (const bad of [
      '{not json',
      JSON.stringify({ version: PERSIST_VERSION - 1, state: { settings: { themeMode: 'dark' } } }),
      JSON.stringify({ version: PERSIST_VERSION, state: { settings: { themeMode: 'sepia' } } }),
    ]) {
      await AsyncStorage.setItem(STORAGE_KEY, bad);
      const store = makeStore();
      await store.dispatch(hydrateStore());
      expect(selectIsHydrated(store.getState())).toBe(true);
      expect(selectThemeMode(store.getState())).toBe(ThemeModes.system);
    }
  });

  it('hydrates only once even if asked twice', async () => {
    await save({ version: PERSIST_VERSION, state: { settings: { themeMode: ThemeModes.dark } } });
    const store = makeStore();
    const firstRun = store.dispatch(hydrateStore());
    const secondRun = store.dispatch(hydrateStore());
    await Promise.all([firstRun, secondRun]);
    expect(AsyncStorage.getItem).toHaveBeenCalledTimes(1);
    expect(selectThemeMode(store.getState())).toBe(ThemeModes.dark);
  });

  it('reset clears the demo data but keeps the session and theme', async () => {
    const store = makeStore();
    await store.dispatch(hydrateStore());
    store.dispatch(themeModeChanged(ThemeModes.dark));
    store.dispatch(dispatcherUpdateReceived());
    await flush();
    await store.dispatch(resetAppData());
    await flush();
    expect(selectThemeMode(store.getState())).toBe(ThemeModes.dark);
    expect((await saved()).state).toMatchObject({
      assignments: { receivedAt: [] },
      settings: { themeMode: ThemeModes.dark },
    });
  });

  it('keeps the schedule on its day across launches, so a trip past midnight stays put', async () => {
    const yesterday = addDays(todayKey(new Date(), OPERATOR_OFFSET), -1);
    const status = {
      byId: {
        'asg-1045': [{ status: 'in_progress', at: '2026-12-01T22:45:00.000Z' }],
      },
    };
    await save({
      version: PERSIST_VERSION,
      state: { assignments: { day: yesterday, receivedAt: [] }, status },
    });
    const store = makeStore();
    await store.dispatch(hydrateStore());
    expect(store.getState().assignments.day).toBe(yesterday);
    expect(store.getState().status.byId).toEqual(status.byId);
  });

  it('starts a fresh demo week when the saved one is over', async () => {
    const status = {
      byId: {
        'asg-1042': [{ status: 'completed', at: '2020-01-01T05:00:00.000Z' }],
      },
    };
    await save({
      version: PERSIST_VERSION,
      state: {
        assignments: { day: '2020-01-01', receivedAt: [] },
        auth: { session: SESSION },
        status,
      },
    });
    const store = makeStore();
    await store.dispatch(hydrateStore());
    expect(store.getState().assignments.day).toBe(todayKey(new Date(), OPERATOR_OFFSET));
    expect(store.getState().status.byId).toEqual({});
    // Like "Reset demo data": the driver stays signed in.
    expect(store.getState().auth.session).toEqual(SESSION);
  });

  it('writes in order, so a slow earlier save never overwrites a later one', async () => {
    const store = makeStore();
    await store.dispatch(hydrateStore());
    // The first write takes longer than the second.
    let stored: string | null = null;
    const slowWrite = (ms: number) => (_key: string, value: string) =>
      new Promise<void>((resolve) =>
        setTimeout(() => {
          stored = value;
          resolve();
        }, ms),
      );
    jest
      .mocked(AsyncStorage.setItem)
      .mockImplementationOnce(slowWrite(30))
      .mockImplementationOnce(slowWrite(0));
    store.dispatch(themeModeChanged(ThemeModes.light));
    await flush(); // the slow write of "light" is now under way
    store.dispatch(themeModeChanged(ThemeModes.dark));
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(JSON.parse(stored ?? 'null').state.settings.themeMode).toBe(ThemeModes.dark);
  });

  it('reset saves even when nothing visibly changed', async () => {
    const store = makeStore();
    await store.dispatch(hydrateStore());
    await store.dispatch(resetAppData());
    expect((await saved()).version).toBe(PERSIST_VERSION);
  });
});
