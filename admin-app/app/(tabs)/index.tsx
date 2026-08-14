import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { BrandHeader } from "@/components/ui/brand-header";
import { ClassPicker } from "@/components/ui/class-picker";
import { Appear } from "@/components/ui/appear";
import { Panel } from "@/components/ui/panel";
import { Icon } from "@/components/ui/icon";
import { Fonts, FontSizes, Spacing } from "@/constants/theme";
import { useThemeColor } from "@/hooks/use-theme-color";
import { useClassRoster } from "@/lib/class-roster";

export default function DashboardScreen() {
  const { standards, students, selectedStandardId, setSelectedStandardId } = useClassRoster();
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");

  const selectedClass = standards.find((standard) => standard.id === selectedStandardId)?.name ?? "All classes";
  const studentCount = useMemo(
    () => students.filter((student) => !selectedStandardId || student.standardId === selectedStandardId).length,
    [students, selectedStandardId],
  );

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <BrandHeader
        title="Admin"
        trailing={
          <ClassPicker
            standards={standards}
            value={selectedStandardId}
            onChange={setSelectedStandardId}
          />
        }
      >
        <Text style={styles.heading}>School workspace</Text>
        <Text style={styles.subheading}>Manage learning content and school operations.</Text>
      </BrandHeader>

      <View style={styles.body}>
        <Appear delay={40}>
          <Panel title="Welcome">
            <Text style={[styles.copy, { color: text }]}>Your admin account is verified and ready.</Text>
            <Text style={[styles.hint, { color: muted }]}>Use the Students tab to review the full roster.</Text>
          </Panel>
        </Appear>

        <Appear delay={100}>
          <Panel title="Class">
            <View style={styles.row}>
              <Icon name="school" size={22} color={text} />
              <Text style={[styles.copy, { color: text }]}>{selectedClass}</Text>
            </View>
            <Text style={[styles.hint, { color: muted }]}>
              {studentCount} {studentCount === 1 ? "student" : "students"} in this class
            </Text>
          </Panel>
        </Appear>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: Spacing.xxl },
  heading: { color: "white", fontFamily: Fonts.bold, fontSize: FontSizes.title },
  subheading: { color: "white", fontFamily: Fonts.regular, fontSize: FontSizes.small, opacity: 0.86, marginTop: Spacing.xs },
  body: { padding: Spacing.screen, gap: Spacing.lg },
  copy: { fontFamily: Fonts.medium, fontSize: FontSizes.body },
  hint: { fontFamily: Fonts.regular, fontSize: FontSizes.small, marginTop: Spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
});
