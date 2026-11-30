/**
 * Build facts read from the app config, for the settings footer.
 */
import Constants from 'expo-constants';

export const APP_NAME = Constants.expoConfig?.name ?? '';
export const APP_VERSION = Constants.expoConfig?.version ?? '';
