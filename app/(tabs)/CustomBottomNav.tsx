import { Ionicons } from "@expo/vector-icons";
import { useRouter, useSegments } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const tabs = [
  { name: "home", label: "Home", icon: "home" },
  { name: "attendance", label: "Attendance", icon: "calendar" },
  { name: "logsheet", label: "Leave", icon: "document-text-outline" },
  { name: "profile", label: "Profile", icon: "person-outline" },
  { name: "quiz", label: "Quiz", icon: "school-outline" },
];

export default function CustomBottomNav() {
  const router = useRouter();
  const segments = useSegments();

  // Determine active tab based on current route segment
  const activeTab = segments[1] ?? "home";

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            onPress={() => router.push(`/${tab.name}`)}
            style={styles.tabButton}
          >
            <Ionicons
              name={tab.icon as any}
              size={22}
              color={isActive ? "#fff" : "#ddd"}
            />
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#7B1FA2",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 25,
    marginHorizontal: 20,
    marginBottom: 20,
    justifyContent: "space-between",
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 10, // lifts it above screen bottom edge
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
  },
  label: {
    fontSize: 10,
    color: "#ddd",
    marginTop: 2,
  },
  activeLabel: {
    color: "#fff",
    fontWeight: "bold",
  },
});
