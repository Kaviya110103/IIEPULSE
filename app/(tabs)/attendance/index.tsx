import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import api from "../../../services/api";

type AttendanceRecord = {
  id: number | string;
  date: string;
  batch_number?: string;
  marked_by?: string;
  status: "Present" | "Absent";
  remarks?: string | null;
};

const formatDate = (value?: string) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function Attendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        const response = await api.get("attendance/", {
          params: { student: "me" },
        });

        const data = response.data;
        setRecords(Array.isArray(data?.results) ? data.results : []);
      } catch (error: any) {
        console.error("Attendance fetch error:", error?.response?.data || error?.message || error);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    loadAttendance();
  }, []);

  const presentCount = records.filter((item) => item.status === "Present").length;
  const absentCount = records.length - presentCount;
  const attendancePercent = records.length
    ? `${Math.round((presentCount / records.length) * 100)}%`
    : "0%";

  const stats = [
    { id: 1, label: "Total Classes", value: records.length, bg: "#F3E5FF", color: "#6B21A8", icon: "school-outline" },
    { id: 2, label: "Present", value: presentCount, bg: "#E7F8EE", color: "#16A34A", icon: "checkmark-circle-outline" },
    { id: 3, label: "Absent", value: absentCount, bg: "#FFEAEA", color: "#DC2626", icon: "close-circle-outline" },
    { id: 4, label: "Attendance", value: attendancePercent, bg: "#EDE9FE", color: "#7C3AED", icon: "bar-chart-outline" },
  ];

  const attendanceDetails = records.map((item) => ({
    id: String(item.id),
    date: formatDate(item.date),
    batch: item.batch_number || "-",
    faculty: item.marked_by || "-",
    status: item.status,
    remarks: item.remarks?.trim() || "-",
  }));

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerCard}>
        <Ionicons name="clipboard-outline" size={28} color="#6B21A8" />
        <Text style={styles.title}>Attendance Overview</Text>
        <Text style={styles.subtitle}>
          {loading ? "Loading attendance..." : "Track your class participation"}
        </Text>
      </View>

      <View style={styles.statsRow}>
        {stats.map((item) => (
          <View key={item.id} style={[styles.statCard, { backgroundColor: item.bg }]}>
            <Ionicons name={item.icon as any} size={24} color={item.color} />
            <Text style={[styles.statValue, { color: item.color }]}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.progressBox}>
        <View style={styles.progressHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="trending-up-outline" size={18} color="#6B21A8" />
            <Text style={styles.progressText}>Attendance Progress</Text>
          </View>
          <Text style={styles.progressPercent}>{attendancePercent}</Text>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: attendancePercent }]} />
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        <Ionicons name="list-outline" size={20} /> Detailed Attendance
      </Text>

      <View style={styles.tableCard}>
        <View style={styles.headerRow}>
          <View style={styles.headerCell}>
            <Ionicons name="calendar-outline" size={16} color="#6B21A8" />
            <Text style={styles.hText}>DATE</Text>
          </View>
          <View style={styles.headerCell}>
            <Ionicons name="layers-outline" size={16} color="#6B21A8" />
            <Text style={styles.hText}>BATCH</Text>
          </View>
          <View style={styles.headerCell}>
            <Ionicons name="person-outline" size={16} color="#6B21A8" />
            <Text style={styles.hText}>FACULTY</Text>
          </View>
          <View style={styles.headerCell}>
            <Ionicons name="checkmark-done-outline" size={16} color="#6B21A8" />
            <Text style={styles.hText}>STATUS</Text>
          </View>
          <View style={styles.headerCell}>
            <Ionicons name="chatbox-ellipses-outline" size={16} color="#6B21A8" />
            <Text style={styles.hText}>REMARKS</Text>
          </View>
        </View>

        {attendanceDetails.map((item, index) => (
          <View
            key={item.id}
            style={[styles.row, index % 2 === 0 && { backgroundColor: "#FAFAFA" }]}
          >
            <Text style={styles.cell}>{item.date}</Text>
            <Text style={styles.cell}>{item.batch}</Text>
            <Text style={styles.cell}>{item.faculty}</Text>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: item.status === "Present" ? "#DCFCE7" : "#FEE2E2" },
              ]}
            >
              <Ionicons
                name={item.status === "Present" ? "checkmark-circle" : "close-circle"}
                size={14}
                color={item.status === "Present" ? "#16A34A" : "#DC2626"}
              />
              <Text
                style={{
                  color: item.status === "Present" ? "#16A34A" : "#DC2626",
                  fontWeight: "700",
                  fontSize: 11,
                  marginLeft: 4,
                }}
              >
                {item.status}
              </Text>
            </View>

            <Text style={styles.cell}>{item.remarks}</Text>
          </View>
        ))}

        {!loading && attendanceDetails.length === 0 && (
          <View style={{ paddingVertical: 20 }}>
            <Text style={{ textAlign: "center", color: "#6B7280", fontSize: 13 }}>
              No attendance records found
            </Text>
          </View>
        )}
      </View>

      <View style={styles.infoBox}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name="information-circle-outline" size={20} color="#6B21A8" />
          <Text style={styles.infoTitle}>Guidelines</Text>
        </View>

        <Text style={styles.infoText}>• Minimum 75% attendance required</Text>
        <Text style={styles.infoText}>• Regular attendance improves performance</Text>

        <Text style={styles.goodText}>
          <Ionicons name="trophy-outline" size={14} /> Excellent Attendance
        </Text>
      </View>

      <Pressable style={styles.backBtnBottom} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={18} color="#fff" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", padding: 16 },
  backBtnBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#6B21A8",
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 20,
  },
  backText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  headerCard: {
    backgroundColor: "#fff",
    padding: 22,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 20,
    elevation: 3,
  },
  title: { fontSize: 20, fontWeight: "800", color: "#6B21A8", marginTop: 6 },
  subtitle: { fontSize: 12, color: "#6B7280" },
  statsRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  statCard: {
    width: "48%",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
    elevation: 2,
  },
  statValue: { fontSize: 20, fontWeight: "800", marginTop: 6 },
  statLabel: { fontSize: 12, color: "#444", marginTop: 2 },
  progressBox: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    elevation: 2,
  },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressText: { fontWeight: "700", color: "#6B21A8" },
  progressPercent: { fontWeight: "700", color: "#16A34A" },
  progressBar: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 8,
    marginTop: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#16A34A",
    borderRadius: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", marginBottom: 10 },
  tableCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderColor: "#EEE",
  },
  headerCell: { flex: 1, alignItems: "center" },
  hText: { fontSize: 11, fontWeight: "800", color: "#6B21A8", marginTop: 2 },
  row: { flexDirection: "row", paddingVertical: 10, alignItems: "center" },
  cell: { flex: 1, textAlign: "center", fontSize: 12, fontWeight: "600" },
  statusBadge: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 4,
    borderRadius: 20,
  },
  infoBox: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#DDD6FE",
  },
  infoTitle: { fontWeight: "800", color: "#6B21A8" },
  infoText: { fontSize: 12, color: "#555", marginTop: 2 },
  goodText: {
    textAlign: "right",
    color: "#16A34A",
    fontWeight: "800",
    marginTop: 8,
  },
});
