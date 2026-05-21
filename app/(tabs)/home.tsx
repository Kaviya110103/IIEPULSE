import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "@/services/api";

type StudentData = {
  first_name?: string;
  last_name?: string;
  student_id?: string;
  course?: string;
  email?: string;
  assigned_batch_number?: string;
  assigned_staff_name?: string;
};

type AnnouncementItem = {
  id: number;
  title: string;
  message: string;
  created_at?: string;
};

type DashboardData = {
  student?: StudentData;
  attendance_percentage?: number;
  total_classes?: number;
  present_classes?: number;
  announcements?: AnnouncementItem[];
};

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-250)).current;

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      setErrorMsg("");
      const response = await api.get("/dashboard/student/");
      setDashboard(response.data);
    } catch (error: any) {
      setErrorMsg(
        error?.response?.data?.error || "Failed to load student dashboard"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHomeData();
  };

  const toggleSidebar = () => {
    Animated.timing(slideAnim, {
      toValue: sidebarOpen ? -250 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
    setSidebarOpen(!sidebarOpen);
  };

  const student = dashboard?.student;
  const studentName =
    `${student?.first_name || ""} ${student?.last_name || ""}`.trim() || "Student";
  const courseName = student?.course || "Not assigned";
  const attendancePercentage = dashboard?.attendance_percentage ?? 0;
  const presentClasses = dashboard?.present_classes ?? 0;
  const totalClasses = dashboard?.total_classes ?? 0;

  const handleDoubtPress = () => {
    Alert.alert("Success", "Your message has been sent!", [
      {
        text: "OK",
        onPress: () =>
          Alert.alert("Still have doubt?", "We are here to help you!"),
      },
    ]);
  };

  if (!fontsLoaded) return null;

  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color="#7B1FA2" />
        <Text style={styles.helperText}>Loading home...</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.errorText}>{errorMsg}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadHomeData}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {sidebarOpen && (
        <TouchableOpacity style={styles.overlay} onPress={toggleSidebar} />
      )}

      <Animated.View
        style={[styles.sidebar, { transform: [{ translateX: slideAnim }] }]}
      >
        <Text style={styles.sidebarTitle}>Menu</Text>

        <Pressable
          style={styles.sideItem}
          onPress={() => {
            toggleSidebar();
            router.push("/announcement");
          }}
        >
          <Ionicons name="megaphone-outline" size={22} />
          <Text style={styles.sideText}>Announcements</Text>
        </Pressable>

        <Pressable
          style={styles.sideItem}
          onPress={() => {
            toggleSidebar();
            router.push("/leaveapply");
          }}
        >
          <Ionicons name="calendar-outline" size={22} />
          <Text style={styles.sideText}>Leave</Text>
        </Pressable>

        <Pressable
          style={styles.sideItem}
          onPress={() => {
            toggleSidebar();
            router.push("/leavehistory");
          }}
        >
          <Ionicons name="reader-outline" size={22} />
          <Text style={styles.sideText}>Leave History</Text>
        </Pressable>

        <Pressable
          style={styles.sideItem}
          onPress={() => {
            toggleSidebar();
            router.push("/support");
          }}
        >
          <Ionicons name="help-buoy-outline" size={22} />
          <Text style={styles.sideText}>Support</Text>
        </Pressable>

        <Pressable
          style={styles.sideItem}
          onPress={() => {
            toggleSidebar();
            router.push("/attendance");
          }}
        >
          <Ionicons name="time-outline" size={22} />
          <Text style={styles.sideText}>Attendance</Text>
        </Pressable>

        <Pressable
          style={styles.sideItem}
          onPress={() => {
            toggleSidebar();
            router.push("/profile");
          }}
        >
          <Ionicons name="person-outline" size={22} />
          <Text style={styles.sideText}>Profile</Text>
        </Pressable>

        <Pressable
          style={styles.sideItem}
          onPress={() => {
            toggleSidebar();
            router.push("/logsheet");
          }}
        >
          <Ionicons name="document-text-outline" size={22} />
          <Text style={styles.sideText}>Log Sheet</Text>
        </Pressable>

        <Pressable
          style={[styles.sideItem, { marginTop: 20 }]}
          onPress={() =>
            Alert.alert("Logout", "Are you sure you want to logout?", [
              { text: "Cancel", style: "cancel" },
              {
                text: "Yes",
                onPress: () => {
                  toggleSidebar();
                  router.push("/modal");
                },
              },
            ])
          }
        >
          <Ionicons name="log-out-outline" size={22} color="red" />
          <Text style={[styles.sideText, { color: "red" }]}>Logout</Text>
        </Pressable>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <Pressable onPress={toggleSidebar}>
            <Ionicons name="menu-outline" size={30} />
          </Pressable>

          <Text style={styles.greeting}>Hallo, {studentName}</Text>

          <View style={styles.iconCircle}>
            <Ionicons name="notifications-outline" size={22} color="#000" />
          </View>
        </View>

        <View style={styles.promoCard}>
          <View style={{ width: "60%" }}>
            <Text style={styles.promoTitle}>IIE Special Discount !</Text>
            <Text style={styles.promoText}>
              Discover new offers for the courses with special discount
            </Text>
            <Pressable style={styles.exploreBtn}>
              <Text style={styles.exploreText}>Explore</Text>
            </Pressable>
          </View>

          <Image
            source={{ uri: "https://i.pravatar.cc/150?img=30" }}
            style={styles.promoImage}
          />
        </View>

        <Text style={styles.sectionTitle}>Course Enrolled</Text>

        <View style={styles.courseCard}>
          <Text style={styles.courseTitle}>{courseName}</Text>
          <Text style={styles.batchText}>
            {student?.assigned_batch_number
              ? `Batch ${student.assigned_batch_number}`
              : "Batch not assigned"}
          </Text>

          <View style={styles.mentorRow}>
            <Image
              source={{ uri: "https://i.pravatar.cc/100" }}
              style={styles.mentorImg}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.mentorName}>
                {student?.assigned_staff_name || "Not assigned"}
              </Text>
              <Text style={styles.mentorRole}>Mentor</Text>
            </View>

            <View style={styles.dateBox}>
              <Ionicons name="person-outline" size={16} />
              <Text style={styles.dateText}>
                ID: {student?.student_id || "N/A"}
              </Text>
            </View>
          </View>

          <Text style={styles.progressText}>
            In progress ({attendancePercentage}%)
          </Text>

          <View style={styles.progressBg}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(attendancePercentage, 100)}%` },
              ]}
            />
          </View>

          <View style={styles.monthBox}>
            <Ionicons name="time-outline" size={16} />
            <Text style={styles.monthText}>
              {presentClasses}/{totalClasses} Classes Attended
            </Text>
          </View>
        </View>

        <View style={styles.lockHeader}>
          <Text style={styles.sectionTitle}>Log Sheet</Text>
          <Pressable onPress={() => router.push("/logsheet")}>
            <Text style={styles.viewAll}>View All</Text>
          </Pressable>
        </View>

        <View style={styles.lockCard}>
          {[{ title: "Empathy map", date: "01 Oct 2025" }].map((item, index) => (
            <View key={index} style={styles.lockRow}>
              <View>
                <Text style={styles.lockTitle}>{item.title}</Text>
                <Text style={styles.lockDate}>{item.date}</Text>
              </View>

              <Pressable onPress={handleDoubtPress} style={styles.checkRow}>
                <Text style={styles.doubtText}>have a doubt</Text>
                <Ionicons
                  name="help-circle-outline"
                  size={20}
                  color="#7B1FA2"
                />
              </Pressable>
            </View>
          ))}
        </View>

        <View style={styles.classCard}>
          <Text style={styles.classHeader}>Upcoming Class</Text>

          <View style={styles.classRow}>
            <View style={{ marginLeft: 0 }}>
              <Text style={styles.classTitle}>{courseName} - Next Session</Text>
              <Text style={styles.classTime}>
                Today • 2:00 PM • Batch {student?.assigned_batch_number || "N/A"}
              </Text>
            </View>
          </View>

          <Pressable onPress={handleDoubtPress} style={styles.checkRow}>
            <Text style={styles.doubtText}>have a doubt</Text>
            <Ionicons name="help-circle-outline" size={20} color="#7B1FA2" />
          </Pressable>

          <View style={styles.divider} />

          <Text style={styles.classHeader}>Previous Class</Text>
          <View style={styles.classRow}>
            <Ionicons name="checkmark-circle-outline" size={24} color="green" />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.classTitle}>
                {courseName} - Previous Session
              </Text>
              <Text style={styles.classTime}>
                Yesterday • Present Classes: {presentClasses}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 90 }} />
      </ScrollView>

      <View style={styles.bottomTab}>
        <Pressable
          onPress={() => router.push("/home")}
          style={{ alignItems: "center" }}
        >
          <Ionicons name="home-outline" size={24} color="white" />
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/attendance")}
          style={{ alignItems: "center" }}
        >
          <Ionicons name="calendar-outline" size={24} color="white" />
          <Text style={styles.navText}>Attendance</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/logsheet")}
          style={{ alignItems: "center" }}
        >
          <Ionicons name="document-text-outline" size={24} color="white" />
          <Text style={styles.navText}>Logsheet</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/profile")}
          style={{ alignItems: "center" }}
        >
          <Ionicons name="person-outline" size={24} color="white" />
          <Text style={styles.navText}>Profile</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/quizzes")}
          style={{ alignItems: "center" }}
        >
          <Ionicons name="school-outline" size={24} color="white" />
          <Text style={styles.navText}>Quizzes</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F7" },

  centerScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F5F7",
    padding: 24,
  },
  helperText: {
    marginTop: 12,
    color: "#6B7280",
    fontFamily: "Poppins_400Regular",
  },
  errorText: {
    color: "#DC2626",
    fontFamily: "Poppins_600SemiBold",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: "#7B1FA2",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: "#fff",
    fontFamily: "Poppins_700Bold",
  },

  sidebar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 250,
    backgroundColor: "#FFFFFF",
    paddingTop: 60,
    paddingHorizontal: 20,
    elevation: 10,
    zIndex: 20,
  },
  overlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    zIndex: 10,
  },
  sidebarTitle: {
    fontSize: 22,
    fontFamily: "Poppins_700Bold",
    marginBottom: 25,
  },
  sideItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 15,
  },
  sideText: {
    fontSize: 16,
    fontFamily: "Poppins_500Medium",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 45,
    paddingHorizontal: 25,
    paddingBottom: 25,
    alignItems: "center",
  },
  greeting: {
    fontSize: 24,
    fontFamily: "Poppins_700Bold",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 10,
  },
  iconCircle: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 50,
    elevation: 3,
  },

  promoCard: {
    backgroundColor: "#FEE4E6",
    margin: 20,
    borderRadius: 24,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    elevation: 2,
  },
  promoTitle: {
    fontSize: 20,
    fontFamily: "Poppins_700Bold",
  },
  promoText: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    marginVertical: 8,
  },
  exploreBtn: {
    backgroundColor: "#7B1FA2",
    paddingVertical: 10,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 15,
    width: 130,
  },
  exploreText: {
    color: "#fff",
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
  },
  promoImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },

  sectionTitle: {
    fontSize: 19,
    fontFamily: "Poppins_700Bold",
    marginHorizontal: 22,
    marginTop: 15,
  },
  courseCard: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 18,
    elevation: 2,
  },
  courseTitle: {
    fontSize: 18,
    fontFamily: "Poppins_700Bold",
  },
  batchText: {
    color: "#777",
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    marginBottom: 12,
  },
  mentorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 5,
  },
  mentorImg: {
    width: 45,
    height: 45,
    borderRadius: 22,
  },
  mentorName: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
  },
  mentorRole: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#777",
  },
  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  progressText: {
    fontFamily: "Poppins_500Medium",
    marginVertical: 10,
    fontSize: 14,
  },
  progressBg: {
    height: 12,
    backgroundColor: "#eee",
    borderRadius: 10,
    marginTop: 5,
  },
  progressFill: {
    height: 12,
    backgroundColor: "#7B1FA2",
    borderRadius: 12,
  },
  monthBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  monthText: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },

  lockHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 22,
    alignItems: "center",
  },
  viewAll: {
    color: "#7B1FA2",
    fontSize: 14,
    fontFamily: "Poppins_500Medium",
  },
  lockCard: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 18,
    padding: 20,
    elevation: 2,
  },
  lockRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  lockTitle: {
    fontSize: 15,
    fontFamily: "Poppins_600SemiBold",
  },
  lockDate: {
    fontSize: 13,
    color: "#777",
    fontFamily: "Poppins_400Regular",
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  doubtText: {
    fontSize: 13,
    fontFamily: "Poppins_400Regular",
    color: "#777",
  },

  classCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 18,
    padding: 20,
    elevation: 2,
  },
  classHeader: {
    fontSize: 16,
    fontFamily: "Poppins_700Bold",
    marginBottom: 10,
  },
  classRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  classTitle: {
    fontSize: 15,
    fontFamily: "Poppins_600SemiBold",
  },
  classTime: {
    fontSize: 13,
    color: "#777",
    fontFamily: "Poppins_400Regular",
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 15,
  },

  bottomTab: {
    backgroundColor: "#7B1FA2",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 18,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  navText: {
    color: "white",
    fontSize: 12,
    marginTop: 3,
    textAlign: "center",
    fontFamily: "Poppins_400Regular",
  },
});
