/**
 * Whether text is tight across the screen: a narrow phone, a large system font
 * size, or both. Measured in "text widths" — the window width divided by the
 * (capped) font scale — so a 360 dp phone at 1.3× counts like a 277 dp one.
 * Rows of side-by-side facts use it to stack instead of breaking words.
 */
import { useWindowDimensions } from 'react-native';

import { MAX_FONT_SCALE } from '@/shared/theme/typography';

/** Below this, three facts side by side ("Bus", "Passengers", "Client") no longer fit. */
export const NARROW_TEXT_WIDTH = 380;

export function useNarrowText(): boolean {
  const { width, fontScale } = useWindowDimensions();
  return width / Math.min(fontScale, MAX_FONT_SCALE) < NARROW_TEXT_WIDTH;
}
