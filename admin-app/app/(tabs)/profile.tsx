import { ScrollView, StyleSheet, Text, View } from "react-native";
import { BrandHeader } from "@/components/ui/brand-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Fonts, FontSizes, Spacing } from "@/constants/theme";
import { authClient, clearBearerToken } from "@/lib/auth";
import { router } from "expo-router";
export default function ProfileScreen() { const { data: session } = authClient.useSession(); const user = session?.user; async function signOut() { await authClient.signOut().catch(() => {}); await clearBearerToken(); } return <ScrollView contentContainerStyle={styles.content}><BrandHeader title="Profile"><View style={styles.identity}><Avatar name={user?.name ?? "Administrator"} uri={user?.image} size={64} /><View><Text style={styles.name}>{user?.name ?? "Administrator"}</Text><Text style={styles.email}>{user?.email}</Text></View></View></BrandHeader><View style={styles.body}><Panel title="Account"><Text style={styles.copy}>Administrator</Text><Text style={styles.hint}>This account has access because its email is active in the admin database.</Text></Panel><Button title="Change password" variant="secondary" onPress={() => router.push("/password")} /><Button title="Sign out" variant="secondary" onPress={signOut} /></View></ScrollView>; }
const styles = StyleSheet.create({ content: { paddingBottom: Spacing.xxl }, identity: { flexDirection: "row", alignItems: "center", gap: Spacing.md }, name: { color: "white", fontFamily: Fonts.semibold, fontSize: FontSizes.subtitle }, email: { color: "white", opacity: 0.86, fontFamily: Fonts.regular, fontSize: FontSizes.small }, body: { padding: Spacing.screen, gap: Spacing.lg }, copy: { fontFamily: Fonts.medium, fontSize: FontSizes.body }, hint: { fontFamily: Fonts.regular, fontSize: FontSizes.small, opacity: 0.7, marginTop: Spacing.sm } });
