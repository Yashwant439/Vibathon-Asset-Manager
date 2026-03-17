import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Colors from "@/constants/colors";
import {
  AgentType,
  getAgentColor,
  getAgentDescription,
  getAgentIcon,
  getAgentLabel,
} from "@/context/MentorContext";

interface AgentCardProps {
  agentType: AgentType;
  selected: boolean;
  onPress: () => void;
}

export function AgentCard({ agentType, selected, onPress }: AgentCardProps) {
  const color = getAgentColor(agentType);
  const icon = getAgentIcon(agentType) as any;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        selected && { borderColor: color, backgroundColor: `${color}15` },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
        <Feather name={icon} size={20} color={color} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.label}>{getAgentLabel(agentType)}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {getAgentDescription(agentType)}
        </Text>
      </View>
      {selected && (
        <View style={[styles.selectedDot, { backgroundColor: color }]} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    marginBottom: 8,
    gap: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  textContainer: {
    flex: 1,
    gap: 3,
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 16,
  },
  selectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
