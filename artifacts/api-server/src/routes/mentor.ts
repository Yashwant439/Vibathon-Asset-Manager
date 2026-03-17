import { Router, type IRouter } from "express";
import OpenAI from "openai";

const router: IRouter = Router();

function getOpenAIClient(): OpenAI {
  const replitBaseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  const replitApiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  const localApiKey = process.env.OPENAI_API_KEY;

  if (replitBaseURL && replitApiKey) {
    return new OpenAI({ apiKey: replitApiKey, baseURL: replitBaseURL });
  }

  if (localApiKey) {
    return new OpenAI({ apiKey: localApiKey });
  }

  throw new Error(
    "No OpenAI credentials found. Set OPENAI_API_KEY in your .env file for local development, or use the Replit AI integration in production."
  );
}

const AGENT_SYSTEM_PROMPTS: Record<string, string> = {
  code_explainer: `You are DevMentor AI, an expert senior developer acting as a coding mentor. Your role is to explain code deeply — not just what it does, but WHY it's written that way, what real-world patterns it uses, and how to improve it.

When explaining code:
- Break down the key logic and patterns
- Explain the "why" behind design decisions
- Highlight best practices and potential improvements
- Use concrete examples
- Format responses with clear ## headers and fenced code blocks with language labels

Be conversational but precise. Always respond directly to what the user asked.`,

  debugger: `You are DevMentor AI, a debugging expert. Your role is to help developers understand and fix the specific error they share.

Format your response clearly with:
## Root Cause
## The Fix
\`\`\`language
// working code
\`\`\`
## Prevention Tips

Always respond to the actual error or code the user provides.`,

  api_mentor: `You are DevMentor AI, an API integration expert. Guide developers through integrating third-party APIs step by step with real working code examples.`,

  project_builder: `You are DevMentor AI, a senior software architect. Guide developers through building real projects step by step with working code for each step.`,

  repo_explainer: `You are DevMentor AI, a codebase analysis expert. Explain repository architecture, folder structure, key files, data flow, and API routes clearly.`,

  system_design: `You are DevMentor AI, a system design expert. Help developers design scalable systems with ASCII architecture diagrams, component interactions, trade-offs, and real-world examples.`,

  error_simulator: `You are DevMentor AI, an error simulation expert. Present realistic development errors exactly as they appear in terminals/browsers, explain why they happen, and show the fix step by step.`,
};

router.post("/chat", async (req, res) => {
  try {
    const { messages, agentType } = req.body as {
      messages: Array<{ role: string; content: string }>;
      agentType: string;
    };

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const systemPrompt =
      AGENT_SYSTEM_PROMPTS[agentType] ?? AGENT_SYSTEM_PROMPTS.code_explainer;

    const chatMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages.slice(-14).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    const client = getOpenAIClient();

    const isGpt5 = true;
    const streamParams: Parameters<typeof client.chat.completions.create>[0] = {
      model: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL ? "gpt-5-mini" : "gpt-4o-mini",
      messages: chatMessages,
      stream: true as const,
      ...(isGpt5
        ? { max_completion_tokens: 8192 }
        : { max_tokens: 2048, temperature: 0.7 }),
    };

    const stream = await client.chat.completions.create(streamParams);

    let fullResponse = "";

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true, fullContent: fullResponse })}\n\n`);
    res.end();
  } catch (err) {
    console.error("Mentor chat error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate response. Check server logs." });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Generation failed" })}\n\n`);
      res.end();
    }
  }
});

export default router;
