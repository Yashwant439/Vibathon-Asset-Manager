import { AgentType } from "@/context/MentorContext";
import { fetch } from "expo/fetch";

export async function generateMentorResponse(
  userMessage: string,
  agentType: AgentType,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  codeSnippet?: string,
  onChunk?: (text: string) => void
): Promise<string> {
  const domain = process.env.EXPO_PUBLIC_DOMAIN ?? "";
  const url = domain
    ? `https://${domain}/api/mentor/chat`
    : "/api/mentor/chat";

  const messages = [
    ...conversationHistory.slice(-14).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user" as const, content: userMessage },
  ];

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, agentType }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    if (!response.body) {
      throw new Error("No response body");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = "";
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const jsonStr = line.slice(6).trim();
        if (!jsonStr) continue;

        try {
          const parsed = JSON.parse(jsonStr) as {
            content?: string;
            done?: boolean;
            fullContent?: string;
            error?: string;
          };

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          if (parsed.done && parsed.fullContent) {
            return parsed.fullContent;
          }

          if (parsed.content) {
            accumulated += parsed.content;
            onChunk?.(accumulated);
          }
        } catch (parseErr) {
          // skip malformed SSE lines
        }
      }
    }

    return accumulated || "No response received.";
  } catch (err) {
    console.error("AI service error:", err);
    throw err;
  }
}
