import { Tabs } from "expo-router";
import { AppTabBar } from "@/components/ui/app-tab-bar";
// ClassRosterProvider lives in the ROOT layout (app/_layout.tsx) so
// non-tab screens like manage-classes can share the same roster/selection.
export default function TabLayout() { return <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}><Tabs.Screen name="index" options={{ title: "Dashboard" }} /><Tabs.Screen name="students" options={{ title: "Students" }} /><Tabs.Screen name="content" options={{ title: "Content" }} /><Tabs.Screen name="profile" options={{ title: "Profile" }} /></Tabs>; }
