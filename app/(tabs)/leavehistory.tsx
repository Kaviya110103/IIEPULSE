import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import api from "@/services/api";

type LeaveHistoryItem = {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  status: "Pending" | "Approved" | "Rejected";
  reason: string;
};

const formatDate = (value: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status?: string): "Pending" | "Approved" | "Rejected" => {
  const value = (status || "").toLowerCase();
  if (value === "approved") return "Approved";
  if (value === "rejected") return "Rejected";
  return "Pending";
};

const formatLeaveType = (type?: string) => {
  if (!type) return "Leave";
  switch (type) {
    case "sick":
      return "Sick Leave";
    case "casual":
      return "Casual Leave";
    case "emergency":
      return "Emergency Leave";
    case "personal":
      return "Personal Leave";
    case "other":
      return "Other";
    default:
      return type;
  }
};

export default function LeaveHistory() {
  const navigation = useNavigation();
  const [history, setHistory] = useState<LeaveHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLeaveHistory = async () => {
      try {
        const response = await api.get("student-leave/");
        const results = Array.isArray(response.data?.results)
          ? response.data.results
          : [];

        const mapped: LeaveHistoryItem[] = results.map((item: any) => ({
          id: String(item.id),
          type: formatLeaveType(item.leave_type),
          startDate: formatDate(item.start_date),
          endDate: formatDate(item.end_date),
          status: formatStatus(item.status),
          reason: item.reason || "-",
        }));

        setHistory(mapped);
      } catch (error: any) {
        console.error("Leave history fetch error:", error?.response?.data || error.message);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };

    loadLeaveHistory();
  }, []);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Approved":
        return styles.approved;
      case "Rejected":
        return styles.rejected;
      default:
        return styles.pending;
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Leave History</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {loading ? (
          <Text style={styles.emptyText}>Loading leave history...</Text>
        ) : history.length === 0 ? (
          <Text style={styles.emptyText}>No leave history found</Text>
        ) : (
          history.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.type}</Text>
                <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
                  <Text style={styles.statusText}>{item.status}</Text>
                </View>
              </View>

              <Text style={styles.text}>
                📅 {item.startDate} → {item.endDate}
              </Text>
              <Text style={styles.text}>📝 {item.reason}</Text>
            </View>
          ))
        )}

        <TouchableOpacity
          style={styles.backBtnBottom}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back-outline" size={16} color="#fff" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F2F5FF",
  },

  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#FFFFFF",
    elevation: 3,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A1A",
  },

  container: {
    padding: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1A1A1A",
  },

  text: {
    fontSize: 14,
    color: "#555",
    marginTop: 8,
  },

  emptyText: {
    textAlign: "center",
    color: "#555",
    fontSize: 14,
    marginTop: 20,
    marginBottom: 20,
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "bold",
  },

  approved: {
    backgroundColor: "#1A8F0A",
  },
  pending: {
    backgroundColor: "#D48806",
  },
  rejected: {
    backgroundColor: "#C71F1F",
  },

  backBtnBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    paddingVertical: 6,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: "#800080",
    alignSelf: "center",
  },
  backText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 5,
  },
});
