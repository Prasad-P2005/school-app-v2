import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { SplashMark } from '@/components/ui/splash-mark';
import { Brand } from '@/constants/theme';

/**
 * Full-screen branded splash shown while the app finishes booting — after the
 * OS splash hides (fonts loaded) but before the auth session has resolved. Its
 * cobalt background matches the native splash configured in app.json, so the
 * hand-off from the system splash to this React view has no colour flash. The
 * brand mark draws itself on over the same blue (see `SplashMark`).
 */
export function AppSplash() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <SplashMark size={132} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand,
  },
});
