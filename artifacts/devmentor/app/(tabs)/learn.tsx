import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { AgentType, getAgentColor, useMentor } from "@/context/MentorContext";

interface LearningPath {
  id: string;
  title: string;
  description: string;
  agent: AgentType;
  steps: { title: string; prompt: string }[];
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  color: string;
}

const LEARNING_PATHS: LearningPath[] = [
  {
    id: "web-basics",
    title: "Web Dev Fundamentals",
    description: "Build your first web app from scratch",
    agent: "project_builder",
    level: "Beginner",
    duration: "5 sessions",
    color: "#3FB950",
    steps: [
      { title: "HTML & CSS Basics", prompt: "Explain HTML structure and CSS styling for beginners" },
      { title: "JavaScript Essentials", prompt: "Teach me JavaScript fundamentals with real examples" },
      { title: "Fetch API & JSON", prompt: "How do I fetch data from an API in JavaScript?" },
      { title: "Build a Weather App", prompt: "Help me build a weather app step by step" },
      { title: "Deploy Your App", prompt: "How do I deploy my web app to the internet?" },
    ],
  },
  {
    id: "api-integration",
    title: "API Integration Mastery",
    description: "Learn to connect any API like a senior dev",
    agent: "api_mentor",
    level: "Intermediate",
    duration: "4 sessions",
    color: "#58A6FF",
    steps: [
      { title: "REST API Concepts", prompt: "Explain REST APIs, HTTP methods, and status codes" },
      { title: "Authentication Patterns", prompt: "How does API authentication work? JWT vs OAuth vs API keys" },
      { title: "Error Handling", prompt: "Best practices for API error handling and retries" },
      { title: "Integrate Stripe", prompt: "How do I integrate Stripe payment API step by step?" },
    ],
  },
  {
    id: "debugging-pro",
    title: "Debugging Like a Pro",
    description: "Fix any error with confidence",
    agent: "error_simulator",
    level: "Beginner",
    duration: "3 sessions",
    color: "#F85149",
    steps: [
      { title: "CORS Errors", prompt: "Simulate and explain a CORS error scenario" },
      { title: "Authentication Failures", prompt: "Simulate a 401 Unauthorized error and explain the fix" },
      { title: "Async/Await Mistakes", prompt: "Show me common async/await bugs and how to fix them" },
    ],
  },
  {
    id: "system-design",
    title: "System Design Basics",
    description: "Think like a software architect",
    agent: "system_design",
    level: "Advanced",
    duration: "4 sessions",
    color: "#BC8CFF",
    steps: [
      { title: "Scalability Concepts", prompt: "Explain horizontal vs vertical scaling with examples" },
      { title: "Database Design", prompt: "How do I choose the right database for my application?" },
      { title: "Caching Strategies", prompt: "Explain caching with Redis and when to use it" },
      { title: "Design a Social App", prompt: "Design the backend architecture for a social media app" },
    ],
  },
];

const ERROR_SIMULATIONS = [
  { error: "CORS Policy Error", agent: "error_simulator" as AgentType, prompt: "Simulate a CORS error and teach me how to fix it step by step" },
  { error: "401 Unauthorized", agent: "error_simulator" as AgentType, prompt: "Simulate a 401 authentication error in an API call and explain the fix" },
  { error: "TypeError: undefined", agent: "debugger" as AgentType, prompt: "Simulate TypeError: Cannot read property of undefined and show debugging steps" },
  { error: "Rate Limit 429", agent: "error_simulator" as AgentType, prompt: "Simulate API rate limiting (HTTP 429) and teach retry strategies" },
  { error: "ENV Variable Missing", agent: "error_simulator" as AgentType, prompt: "Simulate missing environment variable errors and teach proper .env setup" },
];

export default function LearnScreen() {
  const { createConversation, setActiveConversation, setSelectedAgent } = useMentor();
  const insets = useSafeAreaInsets();
  const [expandedPath, setExpandedPath] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 118 : 100;

  const startLearning = (agent: AgentType, prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const conv = createConversation(agent, prompt.slice(0, 40) + "...");
    setActiveConversation(conv);
    setSelectedAgent(agent);
    router.push({ pathname: "/chat/[id]", params: { id: conv.id, initialPrompt: prompt } });
  };

  const levelColor = (level: string) => {
    if (level === "Beginner") return Colors.dark.accentGreen;
    if (level === "Intermediate") return Colors.dark.accent;
    return Colors.dark.accentPurple;
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Learning Paths</Text>
        <Text style={styles.subtitle}>Guided lessons from beginner to pro</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Guided Paths</Text>

        {LEARNING_PATHS.map((path) => (
          <Pressable
            key={path.id}
            style={styles.pathCard}
            onPress={() => setExpandedPath(expandedPath === path.id ? null : path.id)}
          >
            <View style={[styles.pathAccent, { backgroundColor: path.color }]} />
            <View style={styles.pathContent}>
              <View style={styles.pathHeader}>
                <View style={styles.pathMeta}>
                  <Text style={[styles.pathLevel, { color: levelColor(path.level) }]}>
                    {path.level}
                  </Text>
                  <Text style={styles.pathDuration}>{path.duration}</Text>
                </View>
                <Feather
                  name={expandedPath === path.id ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={Colors.dark.textSecondary}
                />
              </View>
              <Text style={styles.pathTitle}>{path.title}</Text>
              <Text style={styles.pathDesc}>{path.description}</Text>

              {expandedPath === path.id && (
                <View style={styles.stepsContainer}>
                  {path.steps.map((step, i) => (
                    <Pressable
                      key={i}
                      style={styles.stepRow}
                      onPress={() => startLearning(path.agent, step.prompt)}
                    >
                      <View style={[styles.stepNum, { backgroundColor: `${path.color}20` }]}>
                        <Text style={[styles.stepNumText, { color: path.color }]}>{i + 1}</Text>
                      </View>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Feather name="arrow-right" size={14} color={Colors.dark.textMuted} />
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </Pressable>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Error Simulator</Text>
        <Text style={styles.sectionSubtitle}>
          Learn by experiencing real developer errors
        </Text>

        <View style={styles.errorGrid}>
          {ERROR_SIMULATIONS.map((sim, i) => (
            <Pressable
              key={i}
              style={({ pressed }) => [
                styles.errorCard,
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => startLearning(sim.agent, sim.prompt)}
            >
              <View style={styles.errorIconRow}>
                <Feather name="alert-triangle" size={16} color={Colors.dark.accentRed} />
                <View style={styles.errorBadge}>
                  <Text style={styles.errorBadgeText}>Simulate</Text>
                </View>
              </View>
              <Text style={styles.errorTitle}>{sim.error}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.tipBox}>
          <Feather name="zap" size={16} color={Colors.dark.accentYellow} />
          <Text style={styles.tipText}>
            Pro tip: Paste real code or error messages from your projects to get personalized guidance
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 8,
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.textSecondary,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
    paddingHorizontal: 20,
    marginTop: -6,
    marginBottom: 12,
  },
  pathCard: {
    flexDirection: "row",
    backgroundColor: Colors.dark.surface,
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  pathAccent: {
    width: 4,
  },
  pathContent: {
    flex: 1,
    padding: 14,
    gap: 6,
  },
  pathHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pathMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pathLevel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  pathDuration: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
  },
  pathTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  pathDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  stepsContainer: {
    marginTop: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.borderLight,
    paddingTop: 12,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  stepTitle: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.text,
  },
  errorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 20,
  },
  errorCard: {
    width: "47%",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    padding: 14,
    gap: 10,
    marginHorizontal: 4,
  },
  errorIconRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  errorBadge: {
    backgroundColor: `${"#F85149"}18`,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  errorBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.accentRed,
  },
  errorTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: `${"#D29922"}10`,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${"#D29922"}30`,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 19,
  },
});
