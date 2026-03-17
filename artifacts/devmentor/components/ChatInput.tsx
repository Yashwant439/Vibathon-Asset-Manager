import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";

interface ChatInputProps {
  onSend: (text: string) => void;
  onCodeEditorToggle: () => void;
  disabled?: boolean;
  hasCode?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  onCodeEditorToggle,
  disabled,
  hasCode,
  placeholder,
}: ChatInputProps) {
  const [text, setText] = useState("");
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSend(trimmed);
    setText("");
  };

  const canSend = text.trim().length > 0 && !disabled;

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom:
            Platform.OS === "web"
              ? 34
              : insets.bottom > 0
              ? insets.bottom
              : 16,
        },
      ]}
    >
      <View style={styles.inputRow}>
        <Pressable
          onPress={onCodeEditorToggle}
          style={[styles.iconBtn, hasCode && styles.iconBtnActive]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather
            name="code"
            size={18}
            color={hasCode ? Colors.dark.accent : Colors.dark.textSecondary}
          />
        </Pressable>

        <TextInput
          ref={inputRef}
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={placeholder || "Ask your mentor anything..."}
          placeholderTextColor={Colors.dark.textMuted}
          multiline
          maxLength={2000}
          onSubmitEditing={Platform.OS === "web" ? handleSend : undefined}
          blurOnSubmit={false}
        />

        <Pressable
          onPress={handleSend}
          disabled={!canSend}
          style={[styles.sendBtn, canSend && styles.sendBtnActive]}
        >
          <Feather
            name="arrow-up"
            size={18}
            color={canSend ? "#fff" : Colors.dark.textMuted}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.background,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
    paddingTop: 10,
    paddingHorizontal: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    backgroundColor: Colors.dark.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnActive: {
    backgroundColor: `${"#58A6FF"}18`,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.text,
    maxHeight: 120,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.dark.border,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnActive: {
    backgroundColor: Colors.dark.accent,
  },
});
