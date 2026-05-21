import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { loginUser } from "@/services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setShowPassword(false);
  }, []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const handleLogin = async () => {
    setErrorMsg("");

    const username = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!username || !cleanPassword) {
      setErrorMsg("Please enter both Email and Password.");
      return;
    }

    if (!username.includes("@") || !username.includes(".")) {
      setErrorMsg("Please enter a valid Email address.");
      return;
    }

    setLoading(true);

    try {
      console.log("LOGIN SCREEN USING HELPER");

      const result = await loginUser({
        username,
        password: cleanPassword,
        user_type: "student",
      });

      if (!result.success) {
        console.log("LOGIN FAILED:", result);
        setErrorMsg(result.error || "Login failed");
        return;
      }

      const user = result.data;

      await AsyncStorage.setItem("student_id", user.student_id || "");
      await AsyncStorage.setItem("student_pk", String(user.student_pk || ""));
      await AsyncStorage.setItem("student_name", user.name || "");

      router.replace("/home");
    } catch (error: any) {
      console.log("LOGIN ERROR STATUS:", error?.response?.status);
      console.log("LOGIN ERROR DATA:", error?.response?.data);
      console.log("LOGIN ERROR MESSAGE:", error?.message);

      setErrorMsg(
        error?.response?.data?.error ||
          error?.response?.data?.detail ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboard}
      >
        <Animated.View style={[styles.formCard, { opacity: fadeAnim }]}>
          <Ionicons name="lock-closed-outline" size={48} color="#800080" />

          <ThemedText style={styles.loginText}>
            {loading ? "Signing in..." : "Login"}
          </ThemedText>

          <ThemedText style={styles.subTitle}>
            Access your account securely
          </ThemedText>

          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={18} color="#800080" />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#9CA3AF"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={18} color="#800080" />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#800080"
              />
            </Pressable>
          </View>

          {errorMsg ? (
            <ThemedText style={styles.errorText}>{errorMsg}</ThemedText>
          ) : null}

          <Pressable
            onPress={handleLogin}
            style={styles.pressableBtn}
            disabled={loading}
          >
            <View style={[styles.loginBtn, loading && styles.loginBtnDisabled]}>
              <Ionicons name="log-in-outline" size={18} color="#fff" />
              <ThemedText style={styles.buttonText}>
                {loading ? "Signing in..." : "Login"}
              </ThemedText>
            </View>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F3FF",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  keyboard: {
    width: "100%",
    justifyContent: "center",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
    alignItems: "center",
  },
  subTitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 24,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    width: "100%",
    backgroundColor: "#F9FAFB",
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    marginLeft: 8,
    marginRight: 6,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 12,
    alignSelf: "flex-start",
  },
  pressableBtn: {
    width: "100%",
    marginTop: 10,
  },
  loginBtn: {
    backgroundColor: "#800080",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: "#800080",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  loginBtnDisabled: {
    opacity: 0.7,
  },
  loginText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});