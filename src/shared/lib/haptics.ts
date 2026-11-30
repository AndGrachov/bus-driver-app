/**
 * Haptic confirmation for actions a driver makes without looking closely: a
 * tap they can feel through gloves. Fire-and-forget — a device without a
 * haptic engine (or a browser without vibration) just stays silent.
 */
import * as Haptics from 'expo-haptics';

const ignore = (): undefined => undefined;

/** A step was recorded. */
export const tapFeedback = (): void => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(ignore);
};

/** A job was finished. */
export const successFeedback = (): void => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
};

/** Something changed that the driver should look at (a dispatcher update). */
export const alertFeedback = (): void => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignore);
};
