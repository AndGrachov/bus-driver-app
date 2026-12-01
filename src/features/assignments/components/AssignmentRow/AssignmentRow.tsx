/**
 * One job in a day section: start time in mono on the left (with "ends 00:50
 * +1" under it for after-midnight jobs), the route and meta on the right.
 * Finished jobs collapse into a quiet dashed row so the open ones stand out;
 * a job that ended without being started is flagged "Not reported", and an
 * unseen dispatcher change gets a pill above the route.
 */
import { Pressable, View } from 'react-native';

import { AssignmentStatus } from '../../model/constants';
import type { AssignmentItem } from '../../hooks/useAssignmentList';
import { isFinished } from '../../lib/timing';
import {
  crossesMidnightLabel,
  metaLabel,
  OPEN_DETAILS_HINT,
  routeLabel,
} from '../../lib/presentation';

import { useStyles } from './useStyles';

import { clockTimeOf } from '@/shared/lib/time';
import { TextLines } from '@/shared/theme/typography';
import { Pill, Text } from '@/shared/ui';

type Props = { item: AssignmentItem; onPress: () => void };

export function AssignmentRow({ item, onPress }: Props) {
  const { styles } = useStyles();
  const { assignment, status, statusLabel, unreported, badge, accessibilityLabel } = item;
  const finished = isFinished(status);
  const endsNextDay = crossesMidnightLabel(assignment);
  const statusStyle =
    status === AssignmentStatus.completed
      ? styles.statusDone
      : status === AssignmentStatus.cancelled || unreported
        ? styles.statusAlert
        : styles.statusActive;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={OPEN_DETAILS_HINT}
      onPress={onPress}
      style={({ pressed }) => [styles.row, finished && styles.rowFinished, pressed && styles.pressed]}
    >
      <View style={styles.timeColumn}>
        <Text style={[styles.time, finished && styles.timeFinished]}>
          {clockTimeOf(assignment.start.time)}
        </Text>
        {endsNextDay ? <Text style={styles.endsNextDay}>{endsNextDay}</Text> : null}
      </View>

      <View style={styles.text}>
        {badge ? <Pill label={badge} /> : null}
        {/* Two lines, so a long route still says where it goes with a status beside it. */}
        <Text style={[styles.route, finished && styles.routeFinished]} numberOfLines={TextLines.double}>
          {routeLabel(assignment)}
        </Text>
        {finished ? null : (
          <Text style={styles.meta} numberOfLines={TextLines.single}>
            {metaLabel(assignment)}
          </Text>
        )}
      </View>

      {statusLabel ? <Text style={[styles.status, statusStyle]}>{statusLabel}</Text> : null}
    </Pressable>
  );
}
