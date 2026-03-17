import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AgentCard } from "@/components/AgentCard";
import Colors from "@/constants/colors";
import {
  AgentType,
  getAgentColor,
  useMentor,
} from "@/context/MentorContext";

const ALL_AGENTS: AgentType[] = [
  "code_explainer",
  "debugger",
  "api_mentor",
  "project_builder",
  "repo_explainer",
  "system_design",
  "error_simulator",
];

export default function AgentsScreen() {
  const { selectedAgent, setSelectedAgent, createConversation, setActiveConversation } = useMentor();
  const insets = useSafeAreaInsets();

  const handleSelectAgent = (agent: AgentType) => {
    setSelectedAgent(agent);
  };

  const handleStartChat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const conv = createConversation(selectedAgent);
    setActiveConversation(conv);
    router.push({ pathname: "/chat/[id]", params: { id: conv.id } });
  };

  const color = getAgentColor(selectedAgent);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 118 : 100;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>AI Agents</Text>
        <Text style={styles.subtitle}>
          Choose a specialized mentor for your task
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.agentList}>
          {ALL_AGENTS.map((agent) => (
            <AgentCard
              key={agent}
              agentType={agent}
              selected={selectedAgent === agent}
              onPress={() => handleSelectAgent(agent)}
            />
          ))}
        </View>

        <View style={styles.modelInfo}>
          <View style={styles.modelRow}>
            <Feather name="cpu" size={14} color={Colors.dark.accentGreen} />
            <Text style={styles.modelText}>Running on-device • No cloud required</Text>
          </View>
          <View style={styles.modelRow}>
            <Feather name="shield" size={14} color={Colors.dark.accentGreen} />
            <Text style={styles.modelText}>Fully private • No data sent anywhere</Text>
          </View>
          <View style={styles.modelRow}>
            <Feather name="wifi-off" size={14} color={Colors.dark.accentGreen} />
            <Text style={styles.modelText}>Works completely offline</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
        <Pressable
          onPress={handleStartChat}
          style={({ pressed }) => [
            styles.startBtn,
            { backgroundColor: color },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Feather name="message-circle" size={18} color="#fff" />
          <Text style={styles.startBtnText}>Start Mentoring Session</Text>
        </Pressable>
      </View>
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
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  agentList: {
    gap: 0,
  },
  modelInfo: {
    marginTop: 24,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    gap: 10,
  },
  modelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  modelText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
    backgroundColor: Colors.dark.background,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
  },
  startBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
