/**
 * Screen frame: themed background, safe areas and screen padding. With
 * `keyboard` the content scrolls and moves above the keyboard, so the primary
 * button stays reachable while typing. Android needs the padding too: the app
 * is edge-to-edge, so the system no longer resizes the window for the keyboard. `padded={false}` leaves the
 * padding to a list that scrolls edge to edge and pads its own content.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStyles } from './useStyles';

type Props = { children: ReactNode; keyboard?: boolean; padded?: boolean };

export function Screen({ children, keyboard = false, padded = true }: Props) {
  const { styles } = useStyles();

  if (!keyboard) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={padded ? styles.content : styles.fill}>{children}</View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
