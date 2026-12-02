/**
 * Whether the window is short (a small Android phone, landscape-sized split
 * screens). Screens with a fixed bottom panel use it to keep that panel to the
 * essentials, so the content above still gets most of the height.
 */
import { useWindowDimensions } from 'react-native';

/** Below this height (dp) a fixed panel with four rows of buttons takes ~45% of the screen. */
export const COMPACT_HEIGHT = 700;

export const useCompactHeight = (): boolean => useWindowDimensions().height < COMPACT_HEIGHT;
