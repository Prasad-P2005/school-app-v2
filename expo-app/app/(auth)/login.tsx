import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';
import { API_BASE_URL } from '@/lib/config';
import { router } from "expo-router";

export default function LoginScreen() {
  const tint = useThemeColor({}, 'tint');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  async function handleEmailSignIn() {
    if (!email || !password) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) {
        Alert.alert('Sign in failed', error.message ?? 'Please check your credentials.');
      }
    } catch {
      Alert.alert('Sign in failed', 'Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
    // The root auth gate observes the new session and redirects to (tabs).
  }

  async function handleSocial(provider: 'google') {
    setSocialLoading(provider);
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: '/'
      });
      if (error) {
        Alert.alert(
          'Social sign-in failed2',
          error.message ??
          'Make sure the provider is configured on the backend (GOOGLE_CLIENT_ID / GITHUB_CLIENT_ID).',
        );
      }
      router.replace("/")
    } catch {
      Alert.alert('Social sign-in failed', 'Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setSocialLoading(null);
    }
  }

  return (
    <Screen centered>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Welcome back</ThemedText>
        <ThemedText style={styles.subtitle}>Sign in to continue learning</ThemedText>
      </ThemedView>

      <View style={styles.form}>
        <Input placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Input placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

        <Button title="Sign in" loading={loading} onPress={handleEmailSignIn} />
      </View>

      <View style={styles.divider}>
        <ThemedView style={[styles.line, { backgroundColor: `${tint}33` }]} />
        <ThemedText style={styles.orText}>or</ThemedText>
        <ThemedView style={[styles.line, { backgroundColor: `${tint}33` }]} />
      </View>

      <View style={styles.socials}>
        <Button
          title="Continue with Google"
          variant="outline"
          loading={socialLoading === 'google'}
          disabled={socialLoading !== null}
          onPress={() => handleSocial('google')}
          style={styles.social}
        />
      </View>

      <View style={styles.footer}>
        <ThemedText>Don&apos;t have an account? </ThemedText>
        <Link href="/(auth)/signup" push>
          <ThemedText type="link">Sign up</ThemedText>
        </Link>
      </View>

      <ThemedText style={styles.hint} numberOfLines={1}>
        API: {API_BASE_URL}
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 6,
  },
  subtitle: {
    opacity: 0.7,
  },
  form: {
    gap: 12,
    marginBottom: 16,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
    gap: 8,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth ? 1 : 0,
  },
  orText: {
    opacity: 0.6,
  },
  socials: {
    gap: 10,
  },
  social: {
    width: '100%',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  hint: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.5,
    marginTop: 24,
  },
});
