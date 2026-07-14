import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient } from '@/lib/auth';

export default function SignupScreen() {
  const tint = useThemeColor({}, 'tint');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  async function handleEmailSignUp() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing details', 'Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Passwords do not match', 'Please re-enter your password.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        email: email.trim(),
        password,
        name: name.trim(),
      });
      if (error) {
        Alert.alert('Sign up failed', error.message ?? 'Could not create your account.');
      }
    } catch {
      Alert.alert('Sign up failed', 'Unable to reach the auth server. Check your network and API URL.');
    } finally {
      setLoading(false);
    }
    // Auto sign-in happens by default; the root gate redirects to (tabs).
  }

  async function handleSocial(provider: 'google' | 'github') {
    setSocialLoading(provider);
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: '/'
      });
      if (error) {
        Alert.alert(
          'Social sign-in failed',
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
    <Screen>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Create account</ThemedText>
        <ThemedText style={styles.subtitle}>Start your learning journey</ThemedText>
      </ThemedView>

      <View style={styles.form}>
        <Input placeholder="Full name" value={name} onChangeText={setName} />
        <Input placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Input placeholder="Password (min 8 chars)" secureTextEntry value={password} onChangeText={setPassword} />
        <Input placeholder="Confirm password" secureTextEntry value={confirm} onChangeText={setConfirm} />

        <Button title="Create account" loading={loading} onPress={handleEmailSignUp} />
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
        <ThemedText>Already have an account? </ThemedText>
        <Link href="/(auth)/login" push>
          <ThemedText type="link">Sign in</ThemedText>
        </Link>
      </View>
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
});
