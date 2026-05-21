import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import api from "@/services/api";

const { width } = Dimensions.get("window");

type QuizItem = {
  id: number;
  title: string;
  description?: string;
  total_questions: number;
  total_marks: number;
  duration_minutes: number;
  passing_marks: number;
  max_attempts: number;
  user_attempts: number;
  best_score?: number | null;
  questions?: any[];
};

export default function QuizHome() {
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const response = await api.get("/quiz/student/");
      setQuizzes(response.data?.results || []);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error?.response?.data?.error || "Failed to load quizzes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, []);

  const aptitudeQuiz = useMemo(() => {
    return quizzes.find((quiz) =>
      quiz.title?.toLowerCase().includes("aptitude")
    );
  }, [quizzes]);

  const technicalQuiz = useMemo(() => {
    return quizzes.find((quiz) =>
      quiz.title?.toLowerCase().includes("technical")
    );
  }, [quizzes]);

  const aptitudeCompleted = !!aptitudeQuiz && aptitudeQuiz.user_attempts > 0;

  const startQuiz = (quiz: QuizItem | undefined, routePath: "/app" | "/tech") => {
    if (!quiz) {
      Alert.alert("Not Available", "This quiz is not available right now.");
      return;
    }

    if (quiz.max_attempts > 0 && quiz.user_attempts >= quiz.max_attempts) {
      Alert.alert("Completed", "You have already used all attempts for this quiz.");
      return;
    }

    router.push({
      pathname: routePath,
      params: { quizId: String(quiz.id) },
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="white" barStyle="dark-content" />
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#800080" />
          <Text style={styles.loaderText}>Loading quizzes...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.mainContainer}>
        <View style={styles.headingRow}>
          <Ionicons name="school" size={34} color="black" />
          <Text style={styles.heading}>Quizzes</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="bulb" size={26} color="black" />
            <Text style={styles.cardTitle}>Aptitude</Text>
          </View>

          <TouchableWithoutFeedback
            onPress={() => startQuiz(aptitudeQuiz, "/app")}
          >
            <View style={[styles.startBtn, !aptitudeQuiz && styles.disabledBtn]}>
              <MaterialIcons name="play-arrow" size={22} color="white" />
              <Text style={styles.startBtnText}>
                {aptitudeQuiz
                  ? aptitudeQuiz.user_attempts > 0
                    ? "Reopen Test"
                    : "Start Test"
                  : "Not Available"}
              </Text>
            </View>
          </TouchableWithoutFeedback>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="laptop" size={26} color="black" />
            <Text style={styles.cardTitle}>Technical</Text>
          </View>

          <TouchableWithoutFeedback
            disabled={!aptitudeCompleted || !technicalQuiz}
            onPress={() => startQuiz(technicalQuiz, "/tech")}
          >
            <View
              style={[
                styles.startBtn,
                (!aptitudeCompleted || !technicalQuiz) && styles.disabledBtn,
              ]}
            >
              <MaterialIcons name="play-arrow" size={22} color="white" />
              <Text style={styles.startBtnText}>
                {!technicalQuiz
                  ? "Not Available"
                  : aptitudeCompleted
                  ? "Start Test"
                  : "Complete Aptitude First"}
              </Text>
            </View>
          </TouchableWithoutFeedback>
        </View>

        <TouchableWithoutFeedback onPress={() => router.back()}>
          <View style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },

  mainContainer: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 30,
  },

  loaderWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
  },

  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: "#444",
  },

  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 40,
  },

  heading: {
    fontSize: 32,
    fontWeight: "700",
    color: "#000",
  },

  card: {
    width: width * 0.75,
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingVertical: 36,
    alignItems: "center",
    marginBottom: 28,
    shadowColor: "#800080",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 12,
  },

  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },

  cardTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
  },

  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#800080",
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 30,
  },

  disabledBtn: {
    backgroundColor: "#cfcfcf",
  },

  startBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 6,
  },

  backButton: {
    marginTop: 30,
    backgroundColor: "#800080",
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 22,
  },

  backButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});
