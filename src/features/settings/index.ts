/**
 * Public API of the settings feature: the saved preferences and the settings
 * screen's view and hooks.
 */
export {
  selectThemeMode,
  settingsSlice,
  settingsStateSchema,
  themeModeChanged,
  type SettingsState,
} from './model/slice';
export { THEME_MODE_LABEL, THEME_MODE_ORDER, themeModeHint } from './lib/labels';
export { useConfirmedAction, type ConfirmedAction } from './hooks/useConfirmedAction';
export { useThemeModeSetting, type ThemeModeSetting } from './hooks/useThemeModeSetting';
export { SettingsView } from './components/SettingsView/SettingsView';
