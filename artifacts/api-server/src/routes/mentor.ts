import { Router, type IRouter } from "express";
import { detectIntent, AGENT_INFO } from "../agents/intentDetector.js";
import { agentHandlers } from "../agents/responses.js";

const router: IRouter = Router();

router.post("/chat", (req, res) => {
  const { message, agentType, context } = req.body as {
    message: string;
    agentType?: string;
    context?: string;
    sessionId?: string;
  };

  if (!message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const resolvedAgent =
    agentType && agentType !== "auto"
      ? (agentType as Exclude<typeof agentType, "auto">)
      : detectIntent(message, context);

  const handler = agentHandlers[resolvedAgent as keyof typeof agentHandlers];
  const response = handler(message, context);
  const agentInfo = AGENT_INFO[resolvedAgent as keyof typeof AGENT_INFO];

  res.json({
    response,
    agentUsed: resolvedAgent,
    agentName: agentInfo?.name ?? "AI Mentor",
    metadata: { timestamp: new Date().toISOString() },
  });
});

router.post("/analyze-code", (req, res) => {
  const { code, language } = req.body as { code: string; language?: string };

  if (!code) {
    res.status(400).json({ error: "code is required" });
    return;
  }

  const handler = agentHandlers.code_explainer;
  const response = handler(`Explain this ${language ?? "code"} code`, code);
  const agentInfo = AGENT_INFO.code_explainer;

  res.json({
    response,
    agentUsed: "code_explainer",
    agentName: agentInfo.name,
    metadata: { language },
  });
});

router.post("/debug", (req, res) => {
  const { error, code } = req.body as { error: string; code?: string };

  if (!error) {
    res.status(400).json({ error: "error message is required" });
    return;
  }

  const handler = agentHandlers.debugger;
  const response = handler(error, code);
  const agentInfo = AGENT_INFO.debugger;

  res.json({
    response,
    agentUsed: "debugger",
    agentName: agentInfo.name,
    metadata: {},
  });
});

const ERROR_SCENARIOS: Record<
  string,
  {
    title: string;
    simulatedError: string;
    explanation: string;
    solution: string;
    bestPractices: string[];
  }
> = {
  cors: {
    title: "CORS Error",
    simulatedError:
      "Access to fetch at 'https://api.example.com/data' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.",
    explanation:
      "CORS (Cross-Origin Resource Sharing) is a security mechanism enforced by browsers. When your frontend (localhost:3000) tries to call an API on a different domain (api.example.com), the browser blocks the request unless the server explicitly allows it via CORS headers. This is a BROWSER-ONLY restriction — tools like Postman won't see this error.",
    solution:
      "Add CORS headers on your backend server:\n\n```javascript\n// Express.js\nconst cors = require('cors');\napp.use(cors({\n  origin: 'http://localhost:3000', // Your frontend URL\n  credentials: true\n}));\n```\n\nFor development, you can allow all origins:\n```javascript\napp.use(cors()); // Allow all origins\n```",
    bestPractices: [
      "Never use wildcard '*' in production with credentials",
      "List specific allowed origins in production",
      "CORS is configured SERVER-SIDE, not on the client",
      "Use a proxy in development (Vite's proxy config) to avoid CORS",
      "Remember: CORS only applies to browsers, not server-to-server calls",
    ],
  },
  rate_limit: {
    title: "Rate Limit Error (429)",
    simulatedError:
      "HTTP 429 Too Many Requests\n{\n  \"error\": \"Rate limit exceeded\",\n  \"message\": \"You have exceeded 100 requests per minute.\",\n  \"retry_after\": 60\n}",
    explanation:
      "APIs limit how many requests you can make in a time window to prevent abuse and ensure fair usage. The 429 status means you've exceeded your quota. Common limits: free tiers often allow 60-100 requests/minute.",
    solution:
      "Implement exponential backoff and caching:\n\n```javascript\nasync function fetchWithRetry(url, retries = 3) {\n  for (let i = 0; i < retries; i++) {\n    const response = await fetch(url);\n    if (response.status === 429) {\n      const waitTime = Math.pow(2, i) * 1000; // 1s, 2s, 4s\n      await new Promise(r => setTimeout(r, waitTime));\n      continue;\n    }\n    return response.json();\n  }\n  throw new Error('Rate limit exceeded after retries');\n}```",
    bestPractices: [
      "Cache API responses to reduce repeated calls",
      "Implement exponential backoff for retries",
      "Respect the 'Retry-After' header if present",
      "Use webhooks instead of polling when possible",
      "Upgrade your API plan if you consistently hit limits",
    ],
  },
  auth: {
    title: "Authentication Error (401/403)",
    simulatedError:
      "HTTP 401 Unauthorized\n{\n  \"error\": \"invalid_token\",\n  \"message\": \"The access token expired at '2024-01-15T10:30:00Z'.\"\n}",
    explanation:
      "401 Unauthorized means your request is missing or has invalid credentials. 403 Forbidden means your credentials are valid but you don't have permission. Common causes: expired JWT token, wrong API key, missing Authorization header.",
    solution:
      "Implement token refresh logic:\n\n```javascript\nasync function apiCall(url) {\n  let token = getStoredToken();\n  \n  const response = await fetch(url, {\n    headers: { 'Authorization': `Bearer ${token}` }\n  });\n  \n  if (response.status === 401) {\n    // Token expired - refresh it\n    token = await refreshAccessToken();\n    storeToken(token);\n    // Retry with new token\n    return fetch(url, {\n      headers: { 'Authorization': `Bearer ${token}` }\n    });\n  }\n  \n  return response;\n}```",
    bestPractices: [
      "Store tokens securely (httpOnly cookies, not localStorage for sensitive apps)",
      "Implement automatic token refresh before expiry",
      "Use short-lived access tokens (15 min) with long-lived refresh tokens",
      "Never log or expose tokens in error messages",
      "Invalidate tokens on logout server-side",
    ],
  },
  env_variable: {
    title: "Missing Environment Variable",
    simulatedError:
      "Error: STRIPE_SECRET_KEY is not defined\n  at Object.<anonymous> (/app/server.js:12:15)\n  at Module._compile (node:internal/modules/cjs/loader:1376:14)\n\nCannot read properties of undefined (reading 'startsWith')",
    explanation:
      "Environment variables are used to store sensitive configuration (API keys, database URLs) outside of your code. When a required env var is missing, your app crashes. This is especially common when deploying — your .env file exists locally but not on the server.",
    solution:
      "Validate env vars at startup:\n\n```javascript\n// env.js - Validate all required vars at startup\nconst required = ['DATABASE_URL', 'STRIPE_SECRET_KEY', 'JWT_SECRET'];\n\nfor (const key of required) {\n  if (!process.env[key]) {\n    throw new Error(`Missing required environment variable: ${key}`);\n  }\n}\n\n// Now safe to use\nconst stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);```",
    bestPractices: [
      "Create a .env.example file with all required keys (no values)",
      "Validate all required env vars at application startup",
      "Never commit .env files to git (add to .gitignore)",
      "Use different .env files for dev/staging/production",
      "In CI/CD, set env vars as secrets in your deployment platform",
    ],
  },
  network_timeout: {
    title: "Network Timeout Error",
    simulatedError:
      "TypeError: Failed to fetch\n  Caused by: TimeoutError: The operation was aborted due to timeout\n  Request to https://slow-api.example.com/data took more than 30000ms",
    explanation:
      "Network timeouts occur when a server takes too long to respond. This can happen due to slow database queries, overloaded servers, or poor network connectivity. Without timeout handling, your app can hang indefinitely.",
    solution:
      "Add timeout handling with AbortController:\n\n```javascript\nasync function fetchWithTimeout(url, timeout = 5000) {\n  const controller = new AbortController();\n  const timer = setTimeout(() => controller.abort(), timeout);\n  \n  try {\n    const response = await fetch(url, { \n      signal: controller.signal \n    });\n    clearTimeout(timer);\n    return response.json();\n  } catch (error) {\n    if (error.name === 'AbortError') {\n      throw new Error(`Request timed out after ${timeout}ms`);\n    }\n    throw error;\n  }\n}```",
    bestPractices: [
      "Always set timeouts on external API calls (5-30 seconds)",
      "Show loading states so users know the app is working",
      "Implement retry logic with exponential backoff",
      "Log slow requests to identify performance bottlenecks",
      "Use streaming for large responses instead of waiting for the full response",
    ],
  },
  "404_not_found": {
    title: "404 Not Found",
    simulatedError:
      "HTTP 404 Not Found\nCannot GET /api/user/profile\n\nNote: Route exists at /api/users/profile (plural)",
    explanation:
      "404 means the URL doesn't match any route on the server. Common causes: typo in the URL, wrong HTTP method (GET vs POST), route not registered, API version mismatch, or resource doesn't exist.",
    solution:
      "Debug with these steps:\n\n```javascript\n// 1. Log all registered routes\napp._router.stack.forEach(r => {\n  if (r.route) console.log(r.route.path);\n});\n\n// 2. Add a catch-all route for better error messages\napp.use('*', (req, res) => {\n  res.status(404).json({\n    error: 'Route not found',\n    method: req.method,\n    path: req.path,\n    available: ['/api/users', '/api/posts']\n  });\n});```",
    bestPractices: [
      "Use consistent naming (plural vs singular: /users not /user)",
      "Version your API: /api/v1/users",
      "Return helpful 404 messages listing available routes",
      "Use a router like express-router to organize routes",
      "Document your API with Swagger/OpenAPI",
    ],
  },
  "500_server_error": {
    title: "500 Internal Server Error",
    simulatedError:
      "HTTP 500 Internal Server Error\n{\n  \"error\": \"Internal Server Error\"\n}\n\n[Server logs show]: UnhandledPromiseRejection: Cannot read properties of null (reading 'id')\n  at getUserById (/app/controllers/userController.js:23:22)",
    explanation:
      "500 errors are unhandled exceptions on the server. The browser gets a generic error, but the real error is in server logs. Always check server logs, not the browser error. Common causes: database query failures, null references, missing error handling.",
    solution:
      "Add global error handling:\n\n```javascript\n// Error handling middleware (must be last!)\napp.use((error, req, res, next) => {\n  // Log full error server-side\n  console.error('Unhandled error:', error);\n  \n  // Send safe message to client\n  res.status(500).json({\n    error: process.env.NODE_ENV === 'development' \n      ? error.message \n      : 'Internal server error'\n  });\n});\n\n// Handle async errors in routes\napp.get('/user/:id', async (req, res, next) => {\n  try {\n    const user = await User.findById(req.params.id);\n    if (!user) return res.status(404).json({ error: 'User not found' });\n    res.json(user);\n  } catch (error) {\n    next(error); // Pass to error handler\n  }\n});```",
    bestPractices: [
      "Always add global error handling middleware in Express",
      "Log errors with full stack traces server-side",
      "Never expose internal errors to clients in production",
      "Use process.on('uncaughtException') as a last resort",
      "Monitor your app with tools like Sentry for production errors",
    ],
  },
};

router.post("/simulate-error", (req, res) => {
  const { errorType } = req.body as { errorType: string };

  const scenario = ERROR_SCENARIOS[errorType];
  if (!scenario) {
    res.status(400).json({ error: "Unknown error type" });
    return;
  }

  res.json({
    errorType,
    ...scenario,
  });
});

router.post("/architecture", (req, res) => {
  const { description, projectType } = req.body as {
    description: string;
    projectType?: string;
  };

  if (!description) {
    res.status(400).json({ error: "description is required" });
    return;
  }

  const lower = description.toLowerCase();

  let nodes: Array<{
    id: string;
    label: string;
    type: string;
    description: string;
  }> = [];
  let edges: Array<{ from: string; to: string; label?: string }> = [];
  let title = "System Architecture";
  let summary = "";

  if (lower.includes("weather")) {
    title = "Weather App Architecture";
    nodes = [
      { id: "user", label: "User Browser", type: "client", description: "React frontend application" },
      { id: "react", label: "React App", type: "frontend", description: "Vite + React SPA with components" },
      { id: "api", label: "Express API", type: "backend", description: "Node.js server proxying weather API" },
      { id: "weather", label: "OpenWeather API", type: "api", description: "External weather data provider" },
      { id: "cache", label: "Redis Cache", type: "cache", description: "Caches weather data for 10 min" },
    ];
    edges = [
      { from: "user", to: "react", label: "HTTP" },
      { from: "react", to: "api", label: "GET /api/weather" },
      { from: "api", to: "cache", label: "Check cache" },
      { from: "api", to: "weather", label: "API Key" },
    ];
    summary = "A simple weather app with a React frontend, Express backend proxy, and Redis caching to avoid hitting API rate limits.";
  } else if (lower.includes("chat") || lower.includes("message")) {
    title = "Real-time Chat Architecture";
    nodes = [
      { id: "client", label: "Browser Client", type: "client", description: "React + Socket.io client" },
      { id: "server", label: "Node.js Server", type: "backend", description: "Express + Socket.io server" },
      { id: "db", label: "PostgreSQL", type: "database", description: "Stores message history and users" },
      { id: "redis", label: "Redis", type: "cache", description: "Pub/sub for multi-server messaging" },
    ];
    edges = [
      { from: "client", to: "server", label: "WebSocket" },
      { from: "server", to: "db", label: "Save messages" },
      { from: "server", to: "redis", label: "Pub/Sub" },
    ];
    summary = "Real-time chat using WebSockets. Redis pub/sub enables scaling to multiple server instances.";
  } else if (lower.includes("e-commerce") || lower.includes("shop") || lower.includes("store")) {
    title = "E-commerce Architecture";
    nodes = [
      { id: "cdn", label: "CDN", type: "service", description: "Serves static assets globally" },
      { id: "frontend", label: "React Storefront", type: "frontend", description: "Product catalog, cart, checkout" },
      { id: "api", label: "API Gateway", type: "backend", description: "Routes to microservices" },
      { id: "orders", label: "Order Service", type: "service", description: "Handles order processing" },
      { id: "inventory", label: "Inventory Service", type: "service", description: "Tracks product stock" },
      { id: "payments", label: "Payment Service", type: "service", description: "Stripe integration" },
      { id: "db", label: "PostgreSQL", type: "database", description: "Products, orders, users" },
      { id: "stripe", label: "Stripe API", type: "api", description: "Payment processing" },
    ];
    edges = [
      { from: "frontend", to: "cdn", label: "Static assets" },
      { from: "frontend", to: "api", label: "HTTP/REST" },
      { from: "api", to: "orders", label: "Route" },
      { from: "api", to: "inventory", label: "Route" },
      { from: "api", to: "payments", label: "Route" },
      { from: "orders", to: "db", label: "SQL" },
      { from: "payments", to: "stripe", label: "API Key" },
    ];
    summary = "E-commerce platform with microservices for orders, inventory, and payments. Each service owns its data.";
  } else {
    title = `${projectType ? projectType + " " : ""}System Architecture`;
    nodes = [
      { id: "client", label: "Client", type: "client", description: "User interface (browser or mobile app)" },
      { id: "frontend", label: "Frontend", type: "frontend", description: "React/Vue/Angular SPA" },
      { id: "backend", label: "Backend API", type: "backend", description: "REST API (Node.js/Python/Go)" },
      { id: "db", label: "Database", type: "database", description: "PostgreSQL for persistent data" },
      { id: "cache", label: "Cache", type: "cache", description: "Redis for performance" },
    ];
    edges = [
      { from: "client", to: "frontend", label: "HTTP/HTTPS" },
      { from: "frontend", to: "backend", label: "REST API" },
      { from: "backend", to: "db", label: "SQL queries" },
      { from: "backend", to: "cache", label: "Cache read/write" },
    ];
    summary =
      "Standard web application architecture with a React frontend, REST API backend, PostgreSQL database, and Redis cache for performance.";
  }

  res.json({ title, nodes, edges, summary });
});

export default router;
