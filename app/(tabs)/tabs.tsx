import { Tabs } from "expo-router";

export default function TabsLayout() {
  // We'll hide the default tab bar
  // and build our own in each screen or once here.

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: "none" }, // Hide default tab bar
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="attendance" />
      <Tabs.Screen name="logsheet" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="quiz" />
    </Tabs>
  );
}
