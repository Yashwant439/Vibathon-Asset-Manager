import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChatInput } from "@/components/ChatInput";
import { CodeEditorPanel } from "@/components/CodeEditorPanel";
import { MessageBubble } from "@/components/MessageBubble";
import { TypingIndicator } from "@/components/TypingIndicator";
import Colors from "@/constants/colors";
import {
  Message,
  getAgentColor,
  getAgentIcon,
  getAgentLabel,
  useMentor,
} from "@/context/MentorContext";
import { generateMentorResponse } from "@/services/aiService";
import { Feather as FeatherType } from "@expo/vector-icons";

export default function ChatScreen() {
  const { id, initialPrompt } = useLocalSearchParams<{ id: string; initialPrompt?: string }>();
  const {
    conversations,
    activeConversation,
    setActiveConversation,
    addMessage,
    updateConversationCode,
    isGenerating,
    setIsGenerating,
  } = useMentor();

  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [codeContent, setCodeContent] = useState("");
  const [streamingContent, setStreamingContent] = useState("");
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const initialPromptSent = useRef(false);

  const conversation = conversations.find((c) => c.id === id) ?? activeConversation;
  const messages = conversation?.messages ?? [];
  const agentType = conversation?.agentType ?? "code_explainer";
  const agentColor = getAgentColor(agentType);
  const agentIcon = getAgentIcon(agentType) as any;

  useEffect(() => {
    if (conversation && !activeConversation) {
      setActiveConversation(conversation);
    }
  }, [conversation]);

  useEffect(() => {
    if (initialPrompt && !initialPromptSent.current && conversation && messages.length === 0) {
      initialPromptSent.current = true;
      setTimeout(() => handleSend(initialPrompt), 300);
    }
  }, [conversation, initialPrompt]);

  const handleSend = useCallback(
    async (text: string) => {
      if (!conversation || isGenerating) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const userMsg = addMessage(conversation.id, {
        role: "user",
        content: codeContent.trim()
          ? `${text}\n\n**Code:**\n\`\`\`\n${codeContent}\n\`\`\``
          : text,
        agentType,
      });

      setCodeContent("");
      setShowCodeEditor(false);
      setIsGenerating(true);

      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      let fullResponse = "";
      const tempId = Date.now().toString();
      setStreamingMsgId(tempId);

      try {
        fullResponse = await generateMentorResponse(
          codeContent.trim()
            ? `${text}\n\nCode context:\n\`\`\`\n${codeContent}\n\`\`\``
            : text,
          agentType,
          history,
          codeContent || conversation.codeSnippet,
          (chunk) => {
            setStreamingContent(chunk);
            flatListRef.current?.scrollToEnd({ animated: false });
          }
        );
      } catch (err) {
        console.error("Chat error:", err);
        fullResponse =
          "## Connection Error\n\nCould not reach the AI mentor. Please check your internet connection and try again.\n\n**Tip:** Make sure the app server is running if you're testing locally.";
      }

      setStreamingContent("");
      setStreamingMsgId(null);

      addMessage(conversation.id, {
        role: "assistant",
        content: fullResponse,
        agentType,
      });

      setIsGenerating(false);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
    [conversation, isGenerating, messages, agentType, codeContent, addMessage]
  );

  const handleAttachCode = () => {
    setShowCodeEditor(false);
    if (codeContent.trim()) {
      updateConversationCode(conversation!.id, codeContent);
    }
  };

  const displayMessages: (Message | { id: string; isTyping: true })[] = [
    ...messages,
    ...(isGenerating && !streamingContent ? [{ id: "typing", isTyping: true as const }] : []),
  ];

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.dark.text} />
        </Pressable>
        <View style={[styles.agentBadge, { backgroundColor: `${agentColor}18` }]}>
          <Feather name={agentIcon} size={14} color={agentColor} />
          <Text style={[styles.agentBadgeText, { color: agentColor }]}>
            {getAgentLabel(agentType)}
          </Text>
        </View>
        <Pressable
          onPress={() => setShowCodeEditor(!showCodeEditor)}
          style={[styles.headerBtn, showCodeEditor && { backgroundColor: `${Colors.dark.accent}18` }]}
        >
          <Feather
            name="code"
            size={18}
            color={showCodeEditor ? Colors.dark.accent : Colors.dark.textSecondary}
          />
        </Pressable>
      </View>

      {messages.length === 0 && !isGenerating && (
        <View style={styles.emptyChat}>
          <View style={[styles.emptyChatIcon, { backgroundColor: `${agentColor}18` }]}>
            <Feather name={agentIcon} size={32} color={agentColor} />
          </View>
          <Text style={styles.emptyChatTitle}>
            {getAgentLabel(agentType)} Ready
          </Text>
          <Text style={styles.emptyChatDesc}>
            Ask me anything about code, errors, APIs, or architecture. I'm your personal senior dev.
          </Text>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={displayMessages}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          if ("isTyping" in item) {
            return <TypingIndicator />;
          }
          const isCurrentStreaming = item.id === streamingMsgId;
          const displayMsg = isCurrentStreaming
            ? { ...item, content: streamingContent }
            : item;
          return (
            <MessageBubble
              message={displayMsg}
              agentType={agentType}
              isStreaming={isCurrentStreaming && !!streamingContent}
            />
          );
        }}
        onContentSizeChange={() => {
          if (messages.length > 0 || isGenerating) {
            flatListRef.current?.scrollToEnd({ animated: false });
          }
        }}
        showsVerticalScrollIndicator={false}
      />

      {showCodeEditor && (
        <CodeEditorPanel
          code={codeContent}
          onChange={setCodeContent}
          onAttach={handleAttachCode}
        />
      )}

      <ChatInput
        onSend={handleSend}
        onCodeEditorToggle={() => setShowCodeEditor(!showCodeEditor)}
        disabled={isGenerating}
        hasCode={!!codeContent.trim() || showCodeEditor}
        placeholder={`Ask ${getAgentLabel(agentType)}...`}
      />
    </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.borderLight,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  agentBadge: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  agentBadgeText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  emptyChat: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 160,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 16,
    zIndex: -1,
  },
  emptyChatIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyChatTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    textAlign: "center",
  },
  emptyChatDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 21,
  },
});
