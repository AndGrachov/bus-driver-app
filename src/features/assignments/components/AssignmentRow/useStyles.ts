import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing, touch } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

/** Open rows match the primary touch height; finished ones step back. */
const ROW_MIN_HEIGHT = touch.primary;
const FINISHED_ROW_MIN_HEIGHT = touch.min + spacing.xs;
/** Fits "23:40" in Martian Mono at 18 pt, and "ends 00:50 +1" below it. */
const TIME_COLUMN_MIN_WIDTH = 84;
const PRESSED_OPACITY = 0.7;
/** The status may wrap ("Not / reported") rather than squeeze the route to one word. */
const STATUS_MAX_WIDTH = '30%';

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    row: {
      minHeight: ROW_MIN_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md + spacing.xs / 2,
      paddingVertical: spacing.sm,
      borderRadius: radii.row,
      backgroundColor: colors.surface,
    },
    rowFinished: {
      minHeight: FINISHED_ROW_MIN_HEIGHT,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.line,
    },
    pressed: { opacity: PRESSED_OPACITY },
    timeColumn: { minWidth: TIME_COLUMN_MIN_WIDTH, gap: spacing.xs / 2 },
    time: { ...type.rowTime, color: colors.text },
    timeFinished: { color: colors.muted, textDecorationLine: 'line-through' },
    endsNextDay: { ...type.meta, fontFamily: fonts.bodySemi, color: colors.muted },
    text: { flex: 1, minWidth: 0, gap: spacing.xs / 2 },
    route: { ...type.body, fontFamily: fonts.bodySemi, color: colors.text },
    routeFinished: { fontFamily: fonts.body, color: colors.muted },
    meta: { ...type.meta, color: colors.muted },
    status: {
      ...type.meta,
      fontFamily: fonts.bodyBold,
      flexShrink: 1,
      maxWidth: STATUS_MAX_WIDTH,
      textAlign: 'right',
    },
    statusDone: { color: colors.statusDone },
    statusActive: { color: colors.statusActive },
    statusAlert: { color: colors.danger },
  });
  return { styles };
}
