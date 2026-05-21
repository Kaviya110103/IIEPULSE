import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const BASE_URL = "https://backend.wingrootechnologies.com/api/";
const PROFILE_URL = `${BASE_URL}students/me/`;

export default function ProfileView() {
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    gender: "",
    dob: "",
    email: "",
    mobile: "",
    course: "",
    batch: "",
    qualification: "",
    joining: "",
    ending: "",
  });
  const [image, setImage] = useState("https://i.pravatar.cc/300");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("access");

      console.log("PROFILE URL:", PROFILE_URL);
      console.log("PROFILE TOKEN EXISTS:", !!token);

      const res = await fetch(PROFILE_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const rawText = await res.text();
      console.log("PROFILE STATUS:", res.status);
      console.log("PROFILE RAW:", rawText);

      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(`Non-JSON response received: ${rawText.slice(0, 120)}`);
      }

      if (!res.ok) {
        throw new Error(data?.detail || data?.error || "Failed to load profile");
      }

      setProfile({
        name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        gender: data.gender || "",
        dob: data.date_of_birth || "",
        email: data.email || "",
        mobile: data.mobile_no || "",
        course: data.course || "",
        batch: data.assigned_batch_number || "",
        qualification: data.qualification || "",
        joining: data.created_at ? data.created_at.split("T")[0] : "",
        ending: "",
      });

      if (data.photo) {
        setImage(`${BASE_URL}${data.photo}`);
      }
    } catch (error) {
      console.log("Profile fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderRow = (icon: any, label: string, key: keyof typeof profile) => (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <Ionicons name={icon} size={18} color="#800080" />
        <Text style={styles.label}>{label}</Text>
      </View>
      {editMode ? (
        <TextInput
          value={profile[key]}
          onChangeText={(text) => setProfile((prev) => ({ ...prev, [key]: text }))}
          style={styles.input}
        />
      ) : (
        <Text style={styles.value}>{profile[key] || "-"}</Text>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color="#800080" />
        <Text style={{ marginTop: 12 }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="person-circle-outline" size={28} color="#800080" />
          <Text style={styles.heading}>Student Profile</Text>
          <Ionicons name="school-outline" size={28} color="#800080" />
        </View>
      </View>

      <View style={styles.profileCenter}>
        <Image source={{ uri: image }} style={styles.avatar} />

        <View style={styles.modeRow}>
          <Pressable
            style={[styles.modeBtn, editMode && styles.modeActive]}
            onPress={() => setEditMode(true)}
          >
            <Text style={styles.modeText}>Edit</Text>
          </Pressable>

          <Pressable
            style={[styles.modeBtn, !editMode && styles.modeActive]}
            onPress={() => setEditMode(false)}
          >
            <Text style={styles.modeText}>View</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="person-outline" size={20} color="#800080" />
          <Text style={styles.cardTitle}>Personal Details</Text>
        </View>
        {renderRow("person-outline", "Name", "name")}
        {renderRow("male-female-outline", "Gender", "gender")}
        {renderRow("calendar-outline", "Date of Birth", "dob")}
        {renderRow("mail-outline", "Email", "email")}
        {renderRow("call-outline", "Mobile", "mobile")}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="briefcase-outline" size={20} color="#800080" />
          <Text style={styles.cardTitle}>Professional Details</Text>
        </View>
        {renderRow("book-outline", "Course", "course")}
        {renderRow("time-outline", "Batch", "batch")}
        {renderRow("school-outline", "Qualification", "qualification")}
        {renderRow("log-in-outline", "Joining Date", "joining")}
        {renderRow("log-out-outline", "Ending Date", "ending")}
      </View>

      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={16} color="#fff" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {Platform.OS === "android" && <View style={{ height: 30 }} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loaderWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Platform.OS === "ios" ? 40 : 20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
  profileCenter: {
    alignItems: "center",
    marginVertical: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  modeRow: {
    flexDirection: "row",
    marginTop: 14,
    gap: 12,
  },
  modeBtn: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#ddd",
  },
  modeActive: {
    backgroundColor: "#800080",
  },
  modeText: {
    color: "#fff",
    fontWeight: "700",
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 18,
    borderRadius: 16,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#800080",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
  },
  rowLeft: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  label: {
    color: "#555",
    fontWeight: "600",
  },
  value: {
    color: "#000",
    maxWidth: "50%",
    textAlign: "right",
  },
  input: {
    borderBottomWidth: 1,
    minWidth: "50%",
    textAlign: "right",
    color: "#000",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#800080",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 20,
    marginTop: 10,
    alignSelf: "center",
    minWidth: 100,
  },
  backText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
});