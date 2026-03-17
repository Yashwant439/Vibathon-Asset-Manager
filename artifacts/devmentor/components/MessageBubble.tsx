import { Feather } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "@/constants/colors";
import { AgentType, Message, getAgentColor } from "@/context/MentorContext";

interface MessageBubbleProps {
  message: Message;
  agentType: AgentType;
  isStreaming?: boolean;
}

function parseMarkdown(text: string): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      let codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <View key={key++} style={styles.codeBlock}>
          {lang ? (
            <Text style={styles.codeLang}>{lang}</Text>
          ) : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text style={styles.codeText}>{codeLines.join("\n")}</Text>
          </ScrollView>
        </View>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <Text key={key++} style={styles.h2}>
          {line.slice(3)}
        </Text>
      );
    } else if (line.startsWith("**") && line.endsWith("**")) {
      elements.push(
        <Text key={key++} style={styles.bold}>
          {line.slice(2, -2)}
        </Text>
      );
    } else if (line.startsWith("- ") || line.startsWith("• ")) {
      elements.push(
        <View key={key++} style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.bulletText}>{renderInline(line.slice(2))}</Text>
        </View>
      );
    } else if (/^\d+\. /.test(line)) {
      const num = line.match(/^(\d+)\. /)?.[1];
      elements.push(
        <View key={key++} style={styles.bulletRow}>
          <Text style={styles.bullet}>{num}.</Text>
          <Text style={styles.bulletText}>{renderInline(line.replace(/^\d+\. /, ""))}</Text>
        </View>
      );
    } else if (line.trim() === "") {
      elements.push(<View key={key++} style={styles.spacer} />);
    } else {
      elements.push(
        <Text key={key++} style={styles.bodyText}>
          {renderInline(line)}
        </Text>
      );
    }
    i++;
  }
  return elements;
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <Text key={i} style={styles.inlineCode}>
          {part.slice(1, -1)}
        </Text>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <Text key={i} style={styles.bold}>
          {part.slice(2, -2)}
        </Text>
      );
    }
    return part;
  });
}

export function MessageBubble({ message, agentType, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const agentColor = getAgentColor(agentType);
  const cursorAnim = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isStreaming) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(cursorAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
          Animated.timing(cursorAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      cursorAnim.setValue(1);
    }
  }, [isStreaming]);

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{message.content}</Text>
        </View>
        <View style={styles.userAvatar}>
          <Feather name="user" size={14} color={Colors.dark.text} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.aiRow}>
      <View style={[styles.aiAvatar, { backgroundColor: `${agentColor}20` }]}>
        <Feather name="cpu" size={14} color={agentColor} />
      </View>
      <View style={styles.aiBubble}>
        {parseMarkdown(message.content)}
        {isStreaming && (
          <Animated.View style={[styles.cursor, { opacity: cursorAnim }]} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  userBubble: {
    maxWidth: "78%",
    backgroundColor: "#1D4ED8",
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userText: {
    fontSize: 15,
    color: "#fff",
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
  },
  userAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.dark.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  aiRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    flexShrink: 0,
  },
  aiBubble: {
    flex: 1,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 18,
    borderTopLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  h2: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    marginTop: 4,
    marginBottom: 2,
  },
  bold: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  bodyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.text,
    lineHeight: 21,
  },
  bulletRow: {
    flexDirection: "row",
    gap: 6,
    paddingLeft: 2,
  },
  bullet: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontFamily: "Inter_400Regular",
    marginTop: 0,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.text,
    lineHeight: 21,
  },
  spacer: {
    height: 6,
  },
  codeBlock: {
    backgroundColor: Colors.dark.codeBackground,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    overflow: "hidden",
    marginVertical: 4,
  },
  codeLang: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
    backgroundColor: Colors.dark.surface,
  },
  codeText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#E6EDF3",
    padding: 12,
    lineHeight: 18,
  },
  inlineCode: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#58A6FF",
    backgroundColor: `${"#58A6FF"}15`,
    paddingHorizontal: 4,
    borderRadius: 3,
  },
  cursor: {
    width: 2,
    height: 16,
    backgroundColor: Colors.dark.accent,
    borderRadius: 1,
    marginTop: 2,
  },
});
