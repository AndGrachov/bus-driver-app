/**
 * One job in a day section: start time in mono on the left (with "ends 00:50
 * +1" under it for after-midnight jobs), the route and meta on the right.
 * Finished jobs collapse into a quiet dashed row so the open ones stand out;
 * a job that ended without being started is flagged "Not reported".
 */
import { Text, View } from 'react-native';

import { AssignmentStatus } from '../../model/constants';
import type { AssignmentItem } from '../../hooks/useAssignmentList';
import { isFinished } from '../../lib/timing';
import { crossesMidnightLabel, metaLabel, routeLabel } from '../../lib/presentation';

import { useStyles } from './useStyles';

import { clockTimeOf } from '@/shared/lib/time';
import { TextLines } from '@/shared/theme/typography';

type Props = { item: AssignmentItem };

export function AssignmentRow({ item }: Props) {
  const { styles } = useStyles();
  const { assignment, status, statusLabel, unreported, accessibilityLabel } = item;
  const finished = isFinished(status);
  const endsNextDay = crossesMidnightLabel(assignment);
  const statusStyle =
    status === AssignmentStatus.completed
      ? styles.statusDone
      : status === AssignmentStatus.cancelled || unreported
        ? styles.statusAlert
        : styles.statusActive;

  return (
    <View
      style={[styles.row, finished && styles.rowFinished]}
      accessible
      accessibilityLabel={accessibilityLabel}
    >
      <View style={styles.timeColumn}>
        <Text style={[styles.time, finished && styles.timeFinished]}>
          {clockTimeOf(assignment.start.time)}
        </Text>
        {endsNextDay ? <Text style={styles.endsNextDay}>{endsNextDay}</Text> : null}
      </View>

      <View style={styles.text}>
        <Text style={[styles.route, finished && styles.routeFinished]} numberOfLines={TextLines.single}>
          {routeLabel(assignment)}
        </Text>
        {finished ? null : (
          <Text style={styles.meta} numberOfLines={TextLines.single}>
            {metaLabel(assignment)}
          </Text>
        )}
      </View>

      {statusLabel ? <Text style={[styles.status, statusStyle]}>{statusLabel}</Text> : null}
    </View>
  );
}
