import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

const DOT_SIZE = 8;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    // The "active" colour: the delay is live information, not an error.
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: radii.chip,
      backgroundColor: colors.statusActive,
    },
    text: { ...type.meta, fontFamily: fonts.bodySemi, color: colors.text, flex: 1 },
  });
  return { styles };
}
