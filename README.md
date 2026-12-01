# Driver

A mobile app for bus and coach drivers: the day's jobs at a glance, the details of each trip, one-tap status updates, a quick "running late" to dispatch, and changes from dispatch the driver can't miss.

Built with Expo (React Native) and TypeScript. Runs in Expo Go, on the iOS simulator and on the web.

## Getting started

Requirements: Node 20+, and either the iOS simulator (Xcode) or Expo Go (SDK 58) on a phone.

```bash
npm install
npx expo start          # i = iOS simulator, w = web, or scan the QR code with Expo Go
npx expo start --ios    # straight to the iOS simulator
```

### Trying it out

- **Sign in** with one tap on "Sign in as the demo driver" at the bottom of the sign-in screen. Or type `driver@depot.test` (or `+49 151 2345678`) with the password `demo1234`.
- **The schedule starts "today"**: on first launch the bundled data is moved onto the current date, so there is a next job, a late-night job running past midnight and jobs on the following days. The schedule then stays on that day, so a trip still running after midnight keeps its date across restarts. Jobs already over sit under "Earlier today". Once the whole demo week is over, the app starts a fresh one.
- **Report progress** with the big button on the next-up card or on a job's screen: "I'm on my way" → "I've arrived at pickup" → "Start trip" → "Complete trip". Every step can be undone for 5 seconds. While a job is on the road the screen stays on.
- **Running late**: in the three hours before the pickup, "Running late" under the status button tells dispatch roughly how late you'll be (about 5, 10 or 15 minutes, or 30 or more). A line on the card confirms what dispatch was told, until dispatch changes the job.
- **Changes from dispatch**: open Settings (top-right on the list) → Demo → "Send dispatcher update". There are two prepared updates. The first moves the next job's pickup 30 minutes later with three more passengers, and gives the job after it another bus. The second cancels a later job and adds a new one. Each update picks the jobs still ahead when it is sent, so the demo works at any time of day. Changed jobs get a pill on the list and a banner with the old and new values on their screen until the driver taps "Got it".
- **Restart the app at any point**: the session, statuses, delay reports, received updates, confirmed changes and theme all come back.
- **Settings → Demo → "Reset demo data"** puts the schedule back to the start; you stay signed in.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Expo dev server |
| `npm run lint` | ESLint (`eslint-config-expo`, import cycles are errors) |
| `npm run typecheck` | TypeScript, strict with `noUncheckedIndexedAccess` |
| `npm test` | Unit tests (Jest, `jest-expo`) |

## Project structure

Code is grouped by feature, with a thin shared layer:

```
src/
  app/                    Expo Router routes: thin screens that compose features
  features/
    auth/                 mock sign-in and the persisted session
    assignments/          schedule data, day grouping, list and details screens
    status/               the status state machine, history, undo, screen kept on
    delays/               "running late" reports before the pickup
    dispatcher-changes/   change detection, diff, acknowledgement, demo updates
    settings/             theme and demo controls
  store/                  Redux store, typed hooks, persistence
  shared/                 theme tokens and typography, UI primitives, time helpers
```

Each feature has `model/` (types, zod schemas, slice), `lib/` (pure functions, where the tests focus), `hooks/`, `components/`, `__tests__/` and a public `index.ts`. Features import each other only through that `index.ts`. When one feature's UI shows another's control (the status button inside an assignment card), the route passes it in through a slot prop, so the dependency goes one way.

## Data

The schedule is bundled JSON (`src/features/assignments/data/`), validated with zod at startup. Additions to the base assignment shape:

| Field | Where | Why |
|---|---|---|
| `revision` | assignment | Increments on every dispatcher edit; drives change detection. Defaults to 1. |
| `notes` | assignment, optional | Free-text instructions from dispatch. |
| `dispatcher` | schedule, optional | Name and phone for the "Call dispatcher" button. |
| `dispatcherUpdates.json` | new file | Ordered demo updates from dispatch. Each lists changes to jobs named by position (`upcoming: 0` is the next job not yet started when the update arrives): a time shift, passengers, bus, cancellation or notes. Each can also add whole new jobs. |

Times are shown in the operator's timezone (the offset in the data), not the phone's. A job ending after midnight reads "ends 00:50 +1". The offset is fixed (`+01:00`), so summer time is not modelled. A real feed would send the right offset with every timestamp.

## Persistence

One versioned AsyncStorage entry holds every saved slice, and each slice is validated with its own schema on restore. A broken or outdated slice falls back to its defaults without wiping the others. Saved: the session, each job's status history, the latest delay report per job, the schedule's day and when each dispatcher update arrived, which change revisions were acknowledged, and the theme. The schedule itself is not stored: on launch it is rebuilt by replaying the saved updates on the bundled data, which gives the same result. The splash screen stays up until saved state is restored, so the first screen already shows it.
