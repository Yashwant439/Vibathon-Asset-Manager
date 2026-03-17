import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { ConversationListItem } from "@/components/ConversationListItem";
import {
  AgentType,
  Conversation,
  getAgentColor,
  getAgentIcon,
  getAgentLabel,
  useMentor,
} from "@/context/MentorContext";

const QUICK_START_AGENTS: { agent: AgentType; prompt: string }[] = [
  { agent: "code_explainer", prompt: "Explain this code pattern" },
  { agent: "debugger", prompt: "Help me fix this error" },
  { agent: "api_mentor", prompt: "How do I integrate Stripe?" },
  { agent: "project_builder", prompt: "Help me build a weather app" },
  { agent: "error_simulator", prompt: "Show me a CORS error" },
  { agent: "system_design", prompt: "Design a chat app backend" },
];

export default function ChatListScreen() {
  const { conversations, createConversation, deleteConversation, setActiveConversation, setSelectedAgent } = useMentor();
  const insets = useSafeAreaInsets();

  const handleQuickStart = (agent: AgentType, prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const conv = createConversation(agent);
    setActiveConversation(conv);
    setSelectedAgent(agent);
    router.push({ pathname: "/chat/[id]", params: { id: conv.id, initialPrompt: prompt } });
  };

  const handleOpenConversation = (conv: Conversation) => {
    setActiveConversation(conv);
    setSelectedAgent(conv.agentType);
    router.push({ pathname: "/chat/[id]", params: { id: conv.id } });
  };

  const handleNewChat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/agents");
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>DevMentor AI</Text>
          <Text style={styles.subtitle}>Your offline coding coach</Text>
        </View>
        <Pressable onPress={handleNewChat} style={styles.newChatBtn}>
          <Feather name="edit-3" size={18} color={Colors.dark.accent} />
        </Pressable>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 118 : 100 }}
        ListHeaderComponent={
          <>
            <View style={styles.quickStartSection}>
              <Text style={styles.sectionLabel}>Quick Start</Text>
              <View style={styles.quickStartGrid}>
                {QUICK_START_AGENTS.map((item) => {
                  const color = getAgentColor(item.agent);
                  const icon = getAgentIcon(item.agent) as any;
                  return (
                    <Pressable
                      key={item.agent}
                      style={({ pressed }) => [
                        styles.quickCard,
                        pressed && { opacity: 0.7 },
                      ]}
                      onPress={() => handleQuickStart(item.agent, item.prompt)}
                    >
                      <View style={[styles.quickIcon, { backgroundColor: `${color}18` }]}>
                        <Feather name={icon} size={16} color={color} />
                      </View>
                      <Text style={styles.quickLabel}>{getAgentLabel(item.agent)}</Text>
                      <Text style={styles.quickPrompt} numberOfLines={2}>{item.prompt}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {conversations.length > 0 && (
              <Text style={styles.sectionLabel}>Recent</Text>
            )}
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="message-square" size={40} color={Colors.dark.textMuted} />
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptyBody}>
              Pick a quick start above or tap an agent to begin learning
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ConversationListItem
            conversation={item}
            onPress={() => handleOpenConversation(item)}
            onDelete={() => deleteConversation(item.id)}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 8,
  },
  greeting: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  newChatBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    alignItems: "center",
    justifyContent: "center",
  },
  quickStartSection: {
    paddingBottom: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.textSecondary,
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    paddingVertical: 10,
    textTransform: "uppercase",
  },
  quickStartGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
  },
  quickCard: {
    width: "47%",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    padding: 14,
    gap: 8,
    marginHorizontal: 4,
  },
  quickIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  quickPrompt: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 16,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  emptyBody: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
});
