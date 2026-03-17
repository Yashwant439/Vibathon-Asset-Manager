import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Colors from "@/constants/colors";

interface CodeEditorPanelProps {
  code: string;
  onChange: (code: string) => void;
  onAttach: () => void;
}

const EXAMPLE_SNIPPETS = [
  {
    label: "fetch API",
    code: `async function fetchData(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(\`HTTP error: \${response.status}\`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Fetch failed:', error);
    throw error;
  }
}`,
  },
  {
    label: "Error example",
    code: `// TypeError: Cannot read property 'map' of undefined
const users = null;
const names = users.map(u => u.name); // Error here!

// Stack trace:
// at Object.<anonymous> (app.js:3:22)
// at Module._compile (internal/modules/cjs/loader.js:1)`,
  },
  {
    label: "Express route",
    code: `router.post('/api/users', async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  
  const user = await db.users.create({ email, password });
  res.status(201).json(user);
});`,
  },
];

export function CodeEditorPanel({ code, onChange, onAttach }: CodeEditorPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSnippet = (snippet: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(snippet);
  };

  const handleAttach = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onAttach();
  };

  const lineCount = code.split("\n").length;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <View style={styles.dots}>
            <View style={[styles.dot, { backgroundColor: "#F85149" }]} />
            <View style={[styles.dot, { backgroundColor: "#D29922" }]} />
            <View style={[styles.dot, { backgroundColor: "#3FB950" }]} />
          </View>
          <Text style={styles.headerTitle}>Code Editor</Text>
          {code.trim() && (
            <View style={styles.lineBadge}>
              <Text style={styles.lineBadgeText}>{lineCount} lines</Text>
            </View>
          )}
        </View>
        <View style={styles.headerRight}>
          {code.trim() && (
            <Pressable onPress={handleAttach} style={styles.attachBtn}>
              <Feather name="paperclip" size={13} color={Colors.dark.accent} />
              <Text style={styles.attachText}>Attach</Text>
            </Pressable>
          )}
          <Feather
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={16}
            color={Colors.dark.textSecondary}
          />
        </View>
      </Pressable>

      {isExpanded && (
        <>
          <View style={styles.quickSnippets}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.snippetRow}>
              {EXAMPLE_SNIPPETS.map((s, i) => (
                <Pressable
                  key={i}
                  onPress={() => handleSnippet(s.code)}
                  style={styles.snippetChip}
                >
                  <Feather name="code" size={11} color={Colors.dark.accent} />
                  <Text style={styles.snippetChipText}>{s.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={styles.editorArea}>
            <View style={styles.lineNumbers}>
              {code.split("\n").map((_, i) => (
                <Text key={i} style={styles.lineNumber}>
                  {i + 1}
                </Text>
              ))}
            </View>
            <TextInput
              style={styles.codeInput}
              value={code}
              onChangeText={onChange}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              placeholder="// Paste your code here..."
              placeholderTextColor={Colors.dark.textMuted}
            />
          </View>

          {code.trim() && (
            <Pressable onPress={handleAttach} style={styles.attachBarBtn}>
              <Feather name="paperclip" size={14} color="#fff" />
              <Text style={styles.attachBarText}>Attach to chat</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    overflow: "hidden",
    marginHorizontal: 16,
    marginBottom: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dots: {
    flexDirection: "row",
    gap: 5,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  headerTitle: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  lineBadge: {
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  lineBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
  },
  attachBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  attachText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.accent,
  },
  quickSnippets: {
    borderTopWidth: 1,
    borderTopColor: Colors.dark.borderLight,
  },
  snippetRow: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  snippetChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  snippetChipText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  editorArea: {
    flexDirection: "row",
    maxHeight: 200,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.borderLight,
  },
  lineNumbers: {
    backgroundColor: Colors.dark.codeBackground,
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: Colors.dark.border,
    minWidth: 36,
    alignItems: "flex-end",
  },
  lineNumber: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
    lineHeight: 18,
  },
  codeInput: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#E6EDF3",
    paddingHorizontal: 12,
    paddingVertical: 12,
    textAlignVertical: "top",
    lineHeight: 18,
  },
  attachBarBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.dark.accent,
    paddingVertical: 10,
    margin: 10,
    borderRadius: 8,
  },
  attachBarText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
