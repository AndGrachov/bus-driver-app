import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing, touch } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

/** The selected segment sits inside the track with this inset. */
const TRACK_INSET = spacing.xs;
const PRESSED_OPACITY = 0.7;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    track: {
      flexDirection: 'row',
      padding: TRACK_INSET,
      gap: TRACK_INSET,
      borderRadius: radii.button,
      backgroundColor: colors.bg,
    },
    segment: {
      flex: 1,
      minHeight: touch.min,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.button - TRACK_INSET,
    },
    // Ink, not yellow: the theme choice is a state, not the screen's main action.
    selected: { backgroundColor: colors.text },
    pressed: { opacity: PRESSED_OPACITY },
    label: { ...type.body, fontFamily: fonts.bodySemi, color: colors.muted },
    selectedLabel: { fontFamily: fonts.bodyBold, color: colors.bg },
  });
  return { styles };
}
