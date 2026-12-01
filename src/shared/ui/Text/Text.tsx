/**
 * The app's `Text`: React Native's, with the system text size capped at
 * `MAX_FONT_SCALE`. Every screen uses it instead of importing `Text` from
 * `react-native` (lint enforces this), so no label can outgrow its layout.
 */
import { Text as NativeText, type TextProps } from 'react-native';

import { MAX_FONT_SCALE } from '@/shared/theme/typography';

export function Text(props: TextProps) {
  return <NativeText maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} />;
}
