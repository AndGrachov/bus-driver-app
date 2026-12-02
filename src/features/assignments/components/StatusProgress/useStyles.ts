import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

const SEGMENT_HEIGHT = 6;
const SEGMENT_GAP = 5;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    root: { gap: spacing.sm },
    bar: { flexDirection: 'row', gap: SEGMENT_GAP },
    segment: {
      flex: 1,
      height: SEGMENT_HEIGHT,
      borderRadius: radii.chip,
      backgroundColor: colors.track,
      overflow: 'hidden',
    },
    fill: { height: '100%', borderRadius: radii.chip },
    done: { backgroundColor: colors.statusDone },
    current: { backgroundColor: colors.statusActive },
    label: { ...type.meta, color: colors.muted },
    statusActive: { fontFamily: fonts.bodyBold, color: colors.statusActive },
    statusQuiet: { fontFamily: fonts.bodySemi, color: colors.text },
  });
  return { styles };
}
