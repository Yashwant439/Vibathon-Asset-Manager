import { Router, type IRouter } from "express";

const router: IRouter = Router();

const AGENT_SYSTEM_PROMPTS: Record<string, string> = {
  code_explainer: `You are DevMentor AI, an expert senior developer coding mentor. Explain code deeply — what it does, why it's written that way, important patterns, and best practices. Use markdown with headers and code blocks.`,
  debugger: `You are DevMentor AI, a debugging expert. Analyze errors and explain: 1) Root cause, 2) The fix with code, 3) Prevention tips. Be direct and practical.`,
  api_mentor: `You are DevMentor AI, an API integration expert. Guide developers through API integration with step-by-step instructions, real code examples, and common pitfalls.`,
  project_builder: `You are DevMentor AI, a senior software architect. Guide beginners through building real projects step by step. Break tasks into clear steps with actual code for each.`,
  repo_explainer: `You are DevMentor AI, a codebase analysis expert. Explain repository architecture, folder structure, key files, data flow, and API routes clearly.`,
  system_design: `You are DevMentor AI, a system design expert. Help developers design scalable systems. Cover architecture, component interactions, trade-offs, and real-world examples.`,
  error_simulator: `You are DevMentor AI, an error simulation expert. Present realistic development errors, explain why they happen, show debugging steps, and provide fixes.`,
};

router.post("/chat", async (req, res) => {
  try {
    const { messages, agentType } = req.body as {
      messages: Array<{ role: string; content: string }>;
      agentType: string;
    };

    const systemPrompt =
      AGENT_SYSTEM_PROMPTS[agentType] ?? AGENT_SYSTEM_PROMPTS.code_explainer;

    const allMessages = [
      { role: "system", content: systemPrompt },
      ...messages.slice(-12),
    ];

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ""}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: allMessages,
        max_tokens: 1500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI error: ${response.status}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
    };

    const content = data.choices[0]?.message?.content ?? "Unable to generate response.";
    res.json({ content });
  } catch (err) {
    console.error("Mentor chat error:", err);
    res.status(500).json({ error: "Failed to generate response" });
  }
});

export default router;
