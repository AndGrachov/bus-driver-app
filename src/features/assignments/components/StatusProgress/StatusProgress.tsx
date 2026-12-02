/**
 * Five-segment progress bar of the status flow plus its sentence: "On the way,
 * step 2 of 5". Done, current and remaining segments differ in lightness, not
 * only hue, so the bar reads in sunlight and for colour-blind drivers.
 *
 * The app's one deliberate motion: when the driver takes a step, the new
 * segment fills from the left, confirming the tap landed. Segments that are
 * already filled when the bar appears don't animate, and the system's reduce
 * motion setting turns it into an instant change.
 */
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { type AssignmentStatusValue } from '../../model/constants';
import { STATUS_LABEL } from '../../model/labels';
import { progressOf, SegmentState, type SegmentStateValue, stepLabel } from '../../lib/progress';

import { useStyles } from './useStyles';

import { Text } from '@/shared/ui';

/** Long enough to be seen at a glance, short enough not to hold up the next tap. */
const FILL_DURATION_MS = 360;
const FILL_EASING = Easing.out(Easing.cubic);
const FULL = 1;
const EMPTY = 0;
const PERCENT = 100;

type Props = { status: AssignmentStatusValue };

export function StatusProgress({ status }: Props) {
  const { styles } = useStyles();
  const { segments } = progressOf(status);
  const step = stepLabel(status);

  return (
    <View style={styles.root}>
      <View style={styles.bar} aria-hidden>
        {segments.map((state, i) => (
          // The flow is fixed, so the index is a stable key.
          <Segment key={i} state={state} />
        ))}
      </View>
      <Text style={styles.label}>
        <Text style={step ? styles.statusActive : styles.statusQuiet}>{STATUS_LABEL[status]}</Text>
        {step ? `, ${step}` : null}
      </Text>
    </View>
  );
}

function Segment({ state }: { state: SegmentStateValue }) {
  const { styles } = useStyles();
  const filled = state !== SegmentState.todo;
  // Starts at its current state, so only later changes animate.
  const fill = useSharedValue(filled ? FULL : EMPTY);

  useEffect(() => {
    fill.set(
      withTiming(filled ? FULL : EMPTY, { duration: FILL_DURATION_MS, easing: FILL_EASING }),
    );
  }, [fill, filled]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * PERCENT}%` }));

  return (
    <View style={styles.segment}>
      <Animated.View
        style={[
          styles.fill,
          state === SegmentState.current ? styles.current : styles.done,
          fillStyle,
        ]}
      />
    </View>
  );
}
