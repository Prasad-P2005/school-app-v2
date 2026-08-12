import { ScrollView, StyleSheet, Text, View } from "react-native";
import { BrandHeader } from "@/components/ui/brand-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Spacing } from "@/constants/theme";
export default function AnalyticsScreen() { return <ScrollView contentContainerStyle={styles.content}><BrandHeader title="Analytics"><Text style={styles.subtitle}>School insights</Text></BrandHeader><View style={styles.body}><EmptyState icon="chart" title="Analytics coming soon" hint="School-level reporting will be available here." /></View></ScrollView>; }
const styles = StyleSheet.create({ content: { paddingBottom: Spacing.xxl }, subtitle: { color: "white", opacity: 0.86 }, body: { padding: Spacing.screen } });
