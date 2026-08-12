import { Tabs } from "expo-router";
import { AppTabBar } from "@/components/ui/app-tab-bar";
export default function TabLayout() { return <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}><Tabs.Screen name="index" options={{ title: "Dashboard" }} /><Tabs.Screen name="analytics" options={{ title: "Analytics" }} /><Tabs.Screen name="profile" options={{ title: "Profile" }} /></Tabs>; }
