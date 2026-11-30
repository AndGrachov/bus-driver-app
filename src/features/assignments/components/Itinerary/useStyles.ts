import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

const MARKER_SIZE = 14;
const MARKER_BORDER = 2;
const LINE_WIDTH = 2;
/** Corner of the drop-off square: rounded enough to look drawn, still a square. */
const SQUARE_RADIUS = 3;
/** Fits "00:20" in Martian Mono at 18 pt plus the "+1" mark, so places align. */
const TIME_COLUMN_MIN_WIDTH = 92;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    stop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
    rail: { width: MARKER_SIZE, alignItems: 'center', alignSelf: 'stretch', paddingTop: spacing.xs },
    marker: {
      width: MARKER_SIZE,
      height: MARKER_SIZE,
      borderRadius: radii.chip,
      borderWidth: MARKER_BORDER,
      borderColor: colors.muted,
    },
    markerFirst: { backgroundColor: colors.text, borderColor: colors.text },
    markerLast: { borderRadius: SQUARE_RADIUS, borderColor: colors.text },
    // Grows with the row, so long place names that wrap keep the rail joined.
    line: { flex: 1, width: LINE_WIDTH, minHeight: spacing.xl, backgroundColor: colors.line },
    timeColumn: { minWidth: TIME_COLUMN_MIN_WIDTH, flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
    time: { ...type.rowTime, color: colors.text },
    dayMark: { ...type.meta, fontFamily: fonts.bodySemi, color: colors.muted },
    place: { ...type.body, color: colors.text, flex: 1, paddingBottom: spacing.lg },
  });
  return { styles };
}
