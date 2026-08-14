import { Tabs } from "expo-router";
import { AppTabBar } from "@/components/ui/app-tab-bar";
import { ClassRosterProvider } from "@/lib/class-roster";
export default function TabLayout() { return <ClassRosterProvider><Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}><Tabs.Screen name="index" options={{ title: "Dashboard" }} /><Tabs.Screen name="students" options={{ title: "Students" }} /><Tabs.Screen name="content" options={{ title: "Content" }} /><Tabs.Screen name="profile" options={{ title: "Profile" }} /></Tabs></ClassRosterProvider>; }
