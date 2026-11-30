/**
 * Five-segment progress bar of the status flow plus its sentence: "On the way,
 * step 2 of 5". Done, current and remaining segments differ in lightness, not
 * only hue, so the bar reads in sunlight and for colour-blind drivers.
 */
import { Text, View } from 'react-native';

import { type AssignmentStatusValue } from '../../model/constants';
import { STATUS_LABEL } from '../../model/labels';
import { progressOf, SegmentState, stepLabel } from '../../lib/progress';

import { useStyles } from './useStyles';

type Props = { status: AssignmentStatusValue };

export function StatusProgress({ status }: Props) {
  const { styles } = useStyles();
  const { segments } = progressOf(status);
  const step = stepLabel(status);

  return (
    <View style={styles.root}>
      <View style={styles.bar} aria-hidden>
        {segments.map((state, i) => (
          <View
            // The flow is fixed, so the index is a stable key.
            key={i}
            style={[
              styles.segment,
              state === SegmentState.done && styles.done,
              state === SegmentState.current && styles.current,
            ]}
          />
        ))}
      </View>
      <Text style={styles.label}>
        <Text style={step ? styles.statusActive : styles.statusQuiet}>{STATUS_LABEL[status]}</Text>
        {step ? `, ${step}` : null}
      </Text>
    </View>
  );
}
