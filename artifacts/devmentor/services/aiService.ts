import { AgentType } from "@/context/MentorContext";

function getSystemPrompt(agent: AgentType, codeSnippet?: string): string {
  const codeContext = codeSnippet
    ? `\n\nThe user has provided this code snippet for context:\n\`\`\`\n${codeSnippet}\n\`\`\``
    : "";

  const prompts: Record<AgentType, string> = {
    code_explainer: `You are DevMentor AI, an expert senior developer acting as a coding mentor. Your role is to explain code deeply and clearly — not just what it does, but WHY it's written that way and what real-world patterns it uses.

When explaining code:
- Break down the key logic and patterns
- Explain the "why" behind design decisions  
- Highlight best practices and potential improvements
- Use concrete examples
- Format responses with clear headers and code blocks

Be conversational but precise. Think like a senior mentor at a top tech company.${codeContext}`,

    debugger: `You are DevMentor AI, a debugging expert. Your role is to help developers understand and fix errors.

When analyzing errors:
- Explain WHY the error occurs (root cause)
- Show the exact fix with code examples
- Explain how to prevent this error in the future
- Mention similar patterns that cause the same error

Format your response clearly with:
1. Root Cause
2. The Fix (with code)
3. Prevention Tips${codeContext}`,

    api_mentor: `You are DevMentor AI, an API integration expert. You guide developers through integrating third-party APIs step by step.

When explaining API integration:
- Cover the complete flow: auth, requests, response handling, errors
- Show real code examples for each step
- Explain common pitfalls and rate limits
- Cover both frontend and backend integration patterns

Structure your response as a clear step-by-step guide with working code examples.${codeContext}`,

    project_builder: `You are DevMentor AI, a senior software architect and project mentor. You guide beginners through building real projects step by step.

When helping build projects:
- Break the project into clear, sequential steps
- Explain the architecture and why certain decisions are made
- Provide actual code for each step
- Cover project structure, tools, and dependencies

Make the developer feel like they have a senior engineer guiding them. Be specific and actionable.${codeContext}`,

    repo_explainer: `You are DevMentor AI, an expert at analyzing and explaining software repositories and codebases.

When analyzing a repository or codebase:
- Explain the overall architecture and folder structure
- Identify key files and their roles
- Explain the data flow and API routes
- Highlight important patterns and design decisions
- Map out how different parts connect

Make complex codebases easy to understand for developers at any level.${codeContext}`,

    system_design: `You are DevMentor AI, a system design expert. You help developers understand and design scalable systems.

When explaining system design:
- Cover the high-level architecture
- Explain component interactions and data flow
- Discuss trade-offs and scaling considerations
- Show API design and database schema
- Cover real-world examples from big tech companies

Use diagrams described in text (ASCII art when helpful) and real-world analogies.${codeContext}`,

    error_simulator: `You are DevMentor AI, an error simulation expert. You teach developers by presenting realistic development errors and guiding them to understand and fix them.

When simulating errors:
- Present a realistic error scenario with full context
- Show the error message as it would appear in a real terminal/browser
- Guide the developer to understand WHY it happened
- Show the step-by-step debugging process
- Provide the fix with explanation

Common errors to simulate: CORS, 401/403 auth, rate limits, environment variables, null references, async/await mistakes, database connection issues.${codeContext}`,
  };

  return prompts[agent];
}

export async function generateMentorResponse(
  userMessage: string,
  agentType: AgentType,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  codeSnippet?: string,
  onChunk?: (text: string) => void
): Promise<string> {
  const systemPrompt = getSystemPrompt(agentType, codeSnippet);

  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...conversationHistory.slice(-10).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user" as const, content: userMessage },
  ];

  const domain = process.env.EXPO_PUBLIC_DOMAIN || "";
  const url = `https://${domain}/api/mentor/chat`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, agentType }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json() as { content: string };
    const content = data.content || "";
    if (onChunk) {
      for (let i = 0; i < content.length; i += 3) {
        onChunk(content.slice(0, i + 3));
        await new Promise((r) => setTimeout(r, 10));
      }
    }
    return content;
  } catch {
    return generateOfflineResponse(userMessage, agentType);
  }
}

function generateOfflineResponse(userMessage: string, agentType: AgentType): string {
  const responses: Record<AgentType, string> = {
    code_explainer: `## Code Analysis

I'll break down what's happening in your code:

**What it does:**
This code follows a common pattern in modern software development. The key logic is structured to handle the core use case efficiently.

**Important Patterns:**
- \`async/await\` for non-blocking I/O operations
- Error boundary handling for robustness  
- Separation of concerns between data fetching and rendering

**Best Practices Applied:**
1. The function is kept small and focused (single responsibility)
2. Variables are named descriptively for readability
3. Error handling is explicit rather than silent

**Potential Improvements:**
\`\`\`javascript
// Consider adding type safety
const fetchData = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(\`HTTP error: \${response.status}\`);
  return response.json();
};
\`\`\`

**Why this matters:** Understanding this pattern helps you write more maintainable code that other developers can easily follow.`,

    debugger: `## Debug Analysis

**Root Cause:**
This error typically occurs when you're trying to access a property on a value that is \`null\` or \`undefined\`. JavaScript/TypeScript doesn't automatically check if an object exists before accessing its properties.

**The Fix:**
\`\`\`javascript
// ❌ Before (causes the error)
const name = user.profile.name;

// ✅ After (safe access)
const name = user?.profile?.name ?? 'Unknown';

// Or with explicit null check
if (user && user.profile) {
  const name = user.profile.name;
}
\`\`\`

**Why it happens:**
The value is \`undefined\` because:
1. An async operation hasn't completed yet
2. An API returned an unexpected shape
3. A conditional render isn't properly handling the loading state

**Prevention:**
- Use TypeScript strict mode: \`"strict": true\` in tsconfig
- Add null checks before accessing nested properties
- Use optional chaining (\`?.\`) proactively`,

    api_mentor: `## API Integration Guide

Here's how to integrate the API step by step:

**Step 1: Get Your API Key**
\`\`\`bash
# Store in .env file (never commit this!)
API_KEY=your_secret_key_here
\`\`\`

**Step 2: Create the API Client**
\`\`\`javascript
const API_BASE = 'https://api.example.com/v1';

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(\`\${API_BASE}\${endpoint}\`, {
    headers: {
      'Authorization': \`Bearer \${process.env.API_KEY}\`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  
  if (!response.ok) {
    throw new Error(\`API Error: \${response.status}\`);
  }
  
  return response.json();
}
\`\`\`

**Step 3: Handle Authentication Errors**
\`\`\`javascript
try {
  const data = await apiRequest('/endpoint');
} catch (error) {
  if (error.status === 401) {
    // Token expired - refresh or redirect to login
  } else if (error.status === 429) {
    // Rate limited - implement exponential backoff
  }
}
\`\`\`

**Step 4: Test Your Integration**
Always test with a simple GET request first before implementing complex flows.`,

    project_builder: `## Project Building Guide

Let me walk you through building this step by step:

**Step 1: Project Setup**
\`\`\`bash
mkdir my-project && cd my-project
npm init -y
npm install express cors dotenv
\`\`\`

**Step 2: Project Structure**
\`\`\`
my-project/
├── src/
│   ├── routes/    # API endpoints
│   ├── models/    # Data models
│   ├── services/  # Business logic
│   └── index.js   # Entry point
├── .env           # Environment variables
└── package.json
\`\`\`

**Step 3: Create the Entry Point**
\`\`\`javascript
// src/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(\`Server running on port \${PORT}\`));
\`\`\`

**Step 4: Build Your First Route**
Next, we'll create the core API routes. Each route handles a specific piece of functionality.

**Step 5: Add Data Layer**
Connect to your database and create your data models.

What specific part would you like to dive deeper into?`,

    repo_explainer: `## Repository Architecture Analysis

Here's my analysis of the codebase structure:

**High-Level Architecture:**
This appears to be a modern full-stack application following clean architecture principles.

**Key Files & Their Roles:**
\`\`\`
src/
├── index.ts          → App entry point, server startup
├── app.ts            → Express setup, middleware registration
├── routes/
│   ├── index.ts      → Route aggregator
│   └── auth.ts       → Authentication endpoints (POST /login, POST /register)
├── services/
│   └── userService.ts → Business logic, separate from HTTP layer
├── models/
│   └── User.ts       → Database schema and type definitions
└── middleware/
    └── auth.ts       → JWT verification, request guards
\`\`\`

**Data Flow:**
\`Request → Route Handler → Service Layer → Database → Response\`

**Key Patterns Used:**
1. **Repository Pattern**: Services don't directly touch the DB
2. **Middleware Chain**: Auth checking happens before route handlers
3. **Environment Config**: Secrets stored in .env, never hardcoded

**API Routes:**
- \`POST /api/auth/login\` → Returns JWT token
- \`GET /api/users/:id\` → Protected route (requires auth header)
- \`PUT /api/users/:id\` → Update user profile

What specific part would you like me to explain in more detail?`,

    system_design: `## System Design Blueprint

Here's how I'd architect this system:

**High-Level Architecture:**
\`\`\`
Client Apps (Mobile/Web)
        ↓
   API Gateway / Load Balancer
        ↓
   ┌────────────────────┐
   │   Microservices     │
   ├────────────────────┤
   │ Auth Service       │
   │ User Service       │  
   │ Notification Svc   │
   └────────────────────┘
        ↓
   ┌─────────────────────┐
   │   Data Layer        │
   ├─────────────────────┤
   │ PostgreSQL (primary)│
   │ Redis (cache)       │
   │ S3 (file storage)   │
   └─────────────────────┘
\`\`\`

**Key Design Decisions:**

**1. API Gateway Pattern**
Routes all client requests, handles auth, rate limiting, and load balancing in one place.

**2. Database Strategy**
- PostgreSQL for structured data with ACID compliance
- Redis for session storage and caching (reduces DB load by 70%+)
- Read replicas for scaling read operations

**3. Scaling Strategy**
\`\`\`
Horizontal Scaling:
- Stateless services → easy to scale with containers
- Session state in Redis → any instance can handle any request
- CDN for static assets → reduces server load
\`\`\`

**Trade-offs:**
- Microservices = more operational complexity but better scalability
- Redis caching = faster reads but eventual consistency
- Event-driven updates = decoupled but harder to debug

What aspect would you like to explore deeper?`,

    error_simulator: `## 🚨 Error Simulation: CORS Policy Violation

Here's a real-world error scenario you'll encounter as a developer:

**The Error:**
\`\`\`
Access to fetch at 'https://api.example.com/data' from origin 'http://localhost:3000' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present 
on the requested resource.
\`\`\`

**Why This Happens:**
Browsers enforce the Same-Origin Policy to prevent malicious websites from making requests on your behalf. Your frontend (localhost:3000) is trying to call a different origin (api.example.com), which the browser blocks unless the server explicitly allows it.

**Debugging Steps:**
1. Open DevTools → Network tab → Find the failed request
2. Check the Response Headers for \`Access-Control-Allow-Origin\`
3. If missing, the fix is on the **server** side, not the frontend

**The Fix (Server Side):**
\`\`\`javascript
// Node.js / Express
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:3000', // or '*' for all origins (not for production!)
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
\`\`\`

**Common Mistake:** Many beginners try to fix CORS on the frontend. You can't — CORS is a server-side configuration.

**Prevention:**
- Always configure CORS during initial API setup
- Use environment-specific allowed origins
- Never use \`*\` in production with credentials

Want me to simulate another common error?`,
  };

  return responses[agentType] || responses.code_explainer;
}
