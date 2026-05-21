import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const BASE_URL = "http://10.0.2.2:8000";
const SUPPORT_URL = `${BASE_URL}/api/student-support/`;

type SupportItem = {
  id: number;
  message: string;
  status: string;
  created_at: string;
  student_name?: string;
};

export default function Support() {
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [supportHistory, setSupportHistory] = useState<SupportItem[]>([]);

  useEffect(() => {
    loadSupportHistory();
  }, []);

  const loadSupportHistory = async () => {
    try {
      const token = await AsyncStorage.getItem("access");

      const res = await fetch(SUPPORT_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      console.log("support history response:", data);

      if (!res.ok) {
        throw new Error(data?.detail || data?.error || "Failed to load support requests");
      }

      if (Array.isArray(data)) {
        setSupportHistory(data);
      } else if (Array.isArray(data.results)) {
        setSupportHistory(data.results);
      } else if (Array.isArray(data.requests)) {
        setSupportHistory(data.requests);
      } else {
        setSupportHistory([]);
      }
    } catch (err) {
      console.log("Support history error:", err);
      setSupportHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      setError("Please type your message");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const token = await AsyncStorage.getItem("access");

      const res = await fetch(SUPPORT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: message.trim(),
        }),
      });

      const data = await res.json();
      console.log("support submit response:", data);

      if (!res.ok) {
        throw new Error(data?.detail || data?.error || "Failed to send message");
      }

      setSubmitted(true);
      setMessage("");
      await loadSupportHistory();
    } catch (err: any) {
      console.log("Support submit error:", err);
      setError(err?.message || "Could not send message");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return dateString.split("T")[0];
  };

  const getStatusColor = (status: string) => {
    if (status === "resolved") return "#2E7D32";
    if (status === "in_progress") return "#EF6C00";
    return "#6A0DAD";
  };

  if (submitted) {
    return (
      <View style={styles.screen}>
        <View style={styles.successCard}>
          <MaterialIcons name="check-circle" size={90} color="#6A0DAD" />

          <Text style={styles.successTitle}>Message Sent!</Text>

          <Text style={styles.successText}>
            Your message has been successfully sent.
            {"\n"}Our support team will contact you soon.
          </Text>

          <TouchableOpacity
            style={styles.successPrimaryBtn}
            onPress={() => setSubmitted(false)}
          >
            <MaterialIcons name="refresh" size={20} color="#fff" />
            <Text style={styles.successPrimaryText}>Send Another Message</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.successBackText}>
              <MaterialIcons name="arrow-back" size={16} /> Back
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <MaterialIcons name="support-agent" size={28} color="#6A0DAD" />
            <Text style={styles.heading}>Support</Text>
          </View>

          <Text style={styles.subText}>
            Tell us your issue or feedback. Our team will get back to you.
          </Text>

          <View
            style={[
              styles.inputWrapper,
              error ? { borderColor: "#E53935" } : null,
            ]}
          >
            <MaterialIcons
              name="message"
              size={22}
              color={error ? "#E53935" : "#6A0DAD"}
            />
            <TextInput
              style={styles.textBox}
              placeholder="Type your message..."
              placeholderTextColor="#777"
              multiline
              value={message}
              onChangeText={(text) => {
                setMessage(text);
                if (error) setError("");
              }}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.primaryBtn, submitting && styles.disabledBtn]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <MaterialIcons
              name={submitting ? "hourglass-top" : "send"}
              size={20}
              color="#fff"
            />
            <Text style={styles.primaryText}>
              {submitting ? "Submitting..." : "Submit"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => router.back()}
          >
            <MaterialIcons name="arrow-back" size={18} color="#6A0DAD" />
            <Text style={styles.secondaryText}>Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.historyCard}>
          <Text style={styles.historyTitle}>Previous Requests</Text>

          {loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="small" color="#6A0DAD" />
              <Text style={styles.loaderText}>Loading support history...</Text>
            </View>
          ) : supportHistory.length === 0 ? (
            <Text style={styles.emptyText}>No support requests found.</Text>
          ) : (
            supportHistory.map((item) => (
              <View key={item.id} style={styles.historyItem}>
                <View style={styles.historyTopRow}>
                  <Text style={styles.historyDate}>{formatDate(item.created_at)}</Text>
                  <Text
                    style={[
                      styles.statusBadge,
                      { color: getStatusColor(item.status) },
                    ]}
                  >
                    {item.status.replace("_", " ")}
                  </Text>
                </View>
                <Text style={styles.historyMessage}>{item.message}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F0F4FF",
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 26,
    elevation: 6,
    marginBottom: 18,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1A1A1A",
  },
  subText: {
    textAlign: "center",
    fontSize: 14,
    color: "#555",
    marginBottom: 18,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 14,
    padding: 14,
    backgroundColor: "#FAFAFF",
  },
  textBox: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: "#333",
    minHeight: 140,
    textAlignVertical: "top",
  },
  errorText: {
    color: "#E53935",
    fontSize: 13,
    marginTop: 6,
    marginLeft: 6,
  },
  primaryBtn: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#6A0DAD",
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    flexDirection: "row",
    gap: 6,
    marginTop: 14,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#6A0DAD",
    backgroundColor: "#FFFFFF",
  },
  secondaryText: {
    color: "#6A0DAD",
    fontSize: 15,
    fontWeight: "600",
  },
  historyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 14,
  },
  loaderWrap: {
    alignItems: "center",
    paddingVertical: 20,
  },
  loaderText: {
    marginTop: 10,
    color: "#555",
  },
  emptyText: {
    textAlign: "center",
    color: "#777",
    paddingVertical: 16,
  },
  historyItem: {
    borderWidth: 1,
    borderColor: "#ECECEC",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    backgroundColor: "#FCFCFF",
  },
  historyTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  historyDate: {
    color: "#666",
    fontSize: 13,
    fontWeight: "600",
  },
  statusBadge: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  historyMessage: {
    color: "#222",
    fontSize: 15,
    lineHeight: 22,
  },
  successCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 30,
    alignItems: "center",
    elevation: 6,
    margin: 20,
    marginTop: "35%",
  },
  successTitle: {
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 20,
    color: "#1A1A1A",
  },
  successText: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginVertical: 16,
    lineHeight: 22,
  },
  successPrimaryBtn: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#6A0DAD",
    paddingVertical: 16,
    paddingHorizontal: 34,
    borderRadius: 18,
    marginTop: 12,
    elevation: 5,
    alignItems: "center",
  },
  successPrimaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  successBackText: {
    marginTop: 18,
    fontSize: 15,
    fontWeight: "600",
    color: "#6A0DAD",
  },
});
