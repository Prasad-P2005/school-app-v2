import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, useRouter, useSegments, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import "react-native-reanimated";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { Poppins_400Regular, Poppins_400Regular_Italic, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, useFonts } from "@expo-google-fonts/poppins";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AppSplash } from "@/components/ui/app-splash";
import { SPLASH_MARK_DURATION_MS } from "@/components/ui/splash-mark";
import { Button } from "@/components/ui/button";
import { Colors, Fonts, Spacing } from "@/constants/theme";
import { authClient, clearBearerToken, getBearerToken } from "@/lib/auth";
import { API_BASE_URL } from "@/lib/config";

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ fade: true, duration: 250 });

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <ThemedView style={styles.errorContainer}><ThemedText type="subtitle">Something went wrong</ThemedText><ThemedText style={styles.errorMessage}>{error.message}</ThemedText><Button title="Try again" variant="secondary" icon="refresh" onPress={retry} /></ThemedView>;
}

export default function RootLayout() {
  const { data: session, isPending } = authClient.useSession();
  const segments = useSegments();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [fontsLoaded, fontError] = useFonts({ Poppins_400Regular, Poppins_400Regular_Italic, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });
  const fontsReady = fontsLoaded || !!fontError;
  const [markPlayed, setMarkPlayed] = useState(false);

  useEffect(() => { if (fontsReady) SplashScreen.hideAsync().catch(() => {}); }, [fontsReady]);
  useEffect(() => { if (!fontsReady) return; const timer = setTimeout(() => setMarkPlayed(true), SPLASH_MARK_DURATION_MS); return () => clearTimeout(timer); }, [fontsReady]);
  useEffect(() => {
    let active = true;
    if (!session) { setAuthorized(false); setCheckingAdmin(false); return; }
    setCheckingAdmin(true);
    (async () => {
      const token = await getBearerToken();
      const response = await fetch(`${API_BASE_URL}/api/admin/me`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!active) return;
      if (response.ok) setAuthorized(true);
      else { await authClient.signOut().catch(() => {}); await clearBearerToken(); setAuthorized(false); router.replace("/(auth)/login?denied=1"); }
      setCheckingAdmin(false);
    })().catch(async () => { if (active) { await clearBearerToken(); setAuthorized(false); setCheckingAdmin(false); } });
    return () => { active = false; };
  }, [session, router]);
  useEffect(() => {
    if (isPending || checkingAdmin) return;
    const inAuth = segments[0] === "(auth)";
    const onIntro = segments[0] === "intro";
    if (!session && !inAuth && !onIntro) router.replace("/(auth)/login");
    if (session && authorized && (inAuth || onIntro)) router.replace("/(tabs)");
  }, [session, isPending, checkingAdmin, authorized, segments, router]);
  if (!fontsReady) return null;
  if (isPending || !markPlayed || checkingAdmin || (session && !authorized)) return <AppSplash />;
  return <KeyboardProvider><ThemeProvider value={DefaultTheme}><Stack screenOptions={{ headerShadowVisible: false, headerTintColor: Colors.light.text, headerTitleStyle: { fontFamily: Fonts.semibold }, headerStyle: { backgroundColor: Colors.light.background }, contentStyle: { backgroundColor: Colors.light.background } }}><Stack.Screen name="(auth)" options={{ headerShown: false }} /><Stack.Screen name="(tabs)" options={{ headerShown: false }} /><Stack.Screen name="intro" options={{ headerShown: false }} /><Stack.Screen name="password" options={{ headerShown: false }} /></Stack><StatusBar style="dark" /></ThemeProvider></KeyboardProvider>;
}
const styles = StyleSheet.create({ errorContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: Spacing.md, padding: Spacing.xl }, errorMessage: { textAlign: "center", opacity: 0.7 } });
