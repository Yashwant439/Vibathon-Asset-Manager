import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import Colors from "@/constants/colors";
import {
  Conversation,
  getAgentColor,
  getAgentIcon,
  getAgentLabel,
} from "@/context/MentorContext";

interface ConversationListItemProps {
  conversation: Conversation;
  onPress: () => void;
  onDelete: () => void;
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function ConversationListItem({
  conversation,
  onPress,
  onDelete,
}: ConversationListItemProps) {
  const color = getAgentColor(conversation.agentType);
  const icon = getAgentIcon(conversation.agentType) as any;
  const lastMsg = conversation.messages[conversation.messages.length - 1];
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.container}
      >
        <View style={[styles.iconContainer, { backgroundColor: `${color}18` }]}>
          <Feather name={icon} size={18} color={color} />
        </View>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.title} numberOfLines={1}>
              {conversation.title}
            </Text>
            <Text style={styles.time}>{timeAgo(conversation.updatedAt)}</Text>
          </View>
          <View style={styles.bottomRow}>
            <Text style={[styles.agentBadge, { color }]}>
              {getAgentLabel(conversation.agentType)}
            </Text>
            {lastMsg && (
              <Text style={styles.preview} numberOfLines={1}>
                {lastMsg.content.slice(0, 50)}
                {lastMsg.content.length > 50 ? "..." : ""}
              </Text>
            )}
          </View>
        </View>
        <Pressable
          onPress={handleDelete}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="trash-2" size={15} color={Colors.dark.textMuted} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.borderLight,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 5,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
    flexShrink: 0,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  agentBadge: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    flexShrink: 0,
  },
  preview: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  deleteBtn: {
    padding: 4,
  },
});
