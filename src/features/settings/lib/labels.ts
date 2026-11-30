/**
 * Driver-facing names for the settings' discrete values.
 */
import { type ThemeMode, ThemeModes } from '@/shared/theme/theme';
import { type ColorScheme, ColorSchemes } from '@/shared/theme/tokens';

/** In the order the picker shows them: the default first. */
export const THEME_MODE_ORDER: readonly ThemeMode[] = [
  ThemeModes.system,
  ThemeModes.light,
  ThemeModes.dark,
];

export const THEME_MODE_LABEL: Record<ThemeMode, string> = {
  [ThemeModes.system]: 'Auto',
  [ThemeModes.light]: 'Light',
  [ThemeModes.dark]: 'Dark',
};

const SCHEME_NAME: Record<ColorScheme, string> = {
  [ColorSchemes.light]: 'light',
  [ColorSchemes.dark]: 'dark',
};

/** Under the picker, so "Auto" is never a mystery: "Follows your phone, now dark." */
export function themeModeHint(mode: ThemeMode, scheme: ColorScheme): string {
  if (mode === ThemeModes.system) return `Follows your phone, now ${SCHEME_NAME[scheme]}.`;
  return mode === ThemeModes.dark
    ? 'Easier on the eyes before dawn and at night.'
    : 'Easier to read in bright daylight.';
}
