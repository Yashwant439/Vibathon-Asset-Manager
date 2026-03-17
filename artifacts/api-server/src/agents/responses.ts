import { AgentType } from "./intentDetector.js";

type AgentHandler = (message: string, context?: string) => string;

export const agentHandlers: Record<Exclude<AgentType, "auto">, AgentHandler> = {
  code_explainer: (message, context) => {
    const code = context || "";
    if (code.trim()) {
      return generateCodeExplanation(code, message);
    }
    return generateConceptExplanation(message);
  },

  debugger: (message, context) => {
    return generateDebugResponse(message, context || "");
  },

  api_mentor: (message, _context) => {
    return generateApiResponse(message);
  },

  project_builder: (message, _context) => {
    return generateProjectResponse(message);
  },

  repo_explainer: (message, context) => {
    return generateRepoResponse(message, context || "");
  },

  system_design: (message, _context) => {
    return generateSystemDesignResponse(message);
  },

  error_simulator: (message, _context) => {
    return generateErrorSimulatorResponse(message);
  },
};

function generateCodeExplanation(code: string, question: string): string {
  const lang = detectLanguage(code);
  const lines = code.split("\n").length;

  let response = `## Code Analysis\n\n`;
  response += `I'm analyzing your **${lang}** code snippet (${lines} lines).\n\n`;

  if (code.includes("fetch(") || code.includes("axios.")) {
    response += `### What This Code Does\nThis code makes an **HTTP request** to fetch data from an external API.\n\n`;
    response += `### Key Concepts\n`;
    response += `- **fetch()** is a built-in browser API for making HTTP requests\n`;
    response += `- It returns a **Promise** that resolves with the Response object\n`;
    response += `- You need to call \`.json()\` to parse the response body\n\n`;
    response += `### The Request Flow\n\`\`\`\nClient → HTTP Request → Server → Response → Parse JSON → Use Data\n\`\`\`\n\n`;
    response += `### Best Practices\n`;
    response += `1. Always add **error handling** with try/catch\n`;
    response += `2. Show a **loading state** while fetching\n`;
    response += `3. Handle **network failures** gracefully\n`;
    response += `4. Use **environment variables** for API URLs\n\n`;
    response += `### Improved Version\n\`\`\`javascript\nasync function fetchData() {\n  try {\n    const response = await fetch(process.env.API_URL);\n    if (!response.ok) throw new Error(\`HTTP error! status: \${response.status}\`);\n    const data = await response.json();\n    return data;\n  } catch (error) {\n    console.error('Fetch failed:', error);\n    throw error;\n  }\n}\n\`\`\``;
  } else if (code.includes("async") || code.includes("await") || code.includes("Promise")) {
    response += `### What This Code Does\nThis uses **asynchronous programming** in JavaScript.\n\n`;
    response += `### Key Concepts\n`;
    response += `- **async/await** is syntactic sugar over Promises\n`;
    response += `- \`await\` pauses execution until the Promise resolves\n`;
    response += `- This makes async code look and behave like synchronous code\n\n`;
    response += `### How Async/Await Works\n\`\`\`\nFunction called → Returns Promise → Execution continues → Promise resolves → Resume with value\n\`\`\`\n\n`;
    response += `### Common Pitfall\nForget \`await\` and you get a **Promise object** instead of the value!\n`;
  } else if (code.includes("useState") || code.includes("useEffect") || code.includes("React")) {
    response += `### What This Code Does\nThis is a **React component** using hooks.\n\n`;
    response += `### Key Concepts\n`;
    response += `- **useState** manages local component state\n`;
    response += `- **useEffect** handles side effects (data fetching, subscriptions)\n`;
    response += `- Components **re-render** when state changes\n\n`;
    response += `### Component Lifecycle\n\`\`\`\nMount → Render → useEffect runs → State change → Re-render → Unmount → Cleanup\n\`\`\`\n`;
  } else {
    response += `### Code Breakdown\n\n`;
    const codeLines = code.split("\n").slice(0, 5);
    codeLines.forEach((line, i) => {
      if (line.trim()) {
        response += `**Line ${i + 1}:** \`${line.trim()}\` — `;
        if (line.includes("function") || line.includes("=>")) {
          response += "Defines a function\n";
        } else if (line.includes("const") || line.includes("let") || line.includes("var")) {
          response += "Declares a variable\n";
        } else if (line.includes("return")) {
          response += "Returns a value from the function\n";
        } else if (line.includes("if") || line.includes("else")) {
          response += "Conditional logic\n";
        } else {
          response += "Executes an operation\n";
        }
      }
    });
    response += `\n### Best Practices\n`;
    response += `1. Use descriptive variable names\n`;
    response += `2. Keep functions small and focused\n`;
    response += `3. Add comments for complex logic\n`;
    response += `4. Handle edge cases and errors\n`;
  }

  if (question && !question.toLowerCase().includes("explain")) {
    response += `\n\n### Your Question: "${question}"\n`;
    response += `The code addresses this by implementing the logic described above. Feel free to paste more code or ask follow-up questions!`;
  }

  return response;
}

function generateConceptExplanation(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("rest api")) {
    return `## REST API Explained

**REST** (Representational State Transfer) is an architectural style for APIs.

### Core Principles
- **Stateless**: Each request contains all needed information
- **Resources**: Data is treated as resources with unique URLs
- **HTTP Methods**: Use GET, POST, PUT, DELETE appropriately

### HTTP Methods
| Method | Purpose | Example |
|--------|---------|---------|
| GET | Read data | \`GET /users/123\` |
| POST | Create data | \`POST /users\` |
| PUT/PATCH | Update data | \`PUT /users/123\` |
| DELETE | Delete data | \`DELETE /users/123\` |

### Example REST API Flow
\`\`\`
Client                    Server
  |                          |
  |-- GET /api/users ------> |
  |                          | (Query DB)
  |<-- 200 { users: [...] } -|
  |                          |
  |-- POST /api/users -----> |
  |   { name: "Alice" }      | (Insert DB)
  |<-- 201 { id: 1, ... } -- |
\`\`\`

### Best Practices
1. Use **nouns** for resource names (\`/users\` not \`/getUsers\`)
2. Return appropriate **HTTP status codes**
3. Version your API: \`/api/v1/users\`
4. Use **pagination** for large datasets`;
  }

  if (lower.includes("async") || lower.includes("promise")) {
    return `## Asynchronous JavaScript

JavaScript is **single-threaded** but handles async operations using an event loop.

### The Problem
If everything was synchronous, a slow database query would **freeze** your entire app.

### Solutions: Callbacks → Promises → Async/Await

**Callbacks (old way)**
\`\`\`javascript
getData(function(result) {
  processData(result, function(processed) {
    saveData(processed, function() { /* done */ });
  });
}); // "Callback Hell" 😱
\`\`\`

**Promises (better)**
\`\`\`javascript
getData()
  .then(result => processData(result))
  .then(processed => saveData(processed))
  .catch(error => console.error(error));
\`\`\`

**Async/Await (best)**
\`\`\`javascript
async function run() {
  try {
    const result = await getData();
    const processed = await processData(result);
    await saveData(processed);
  } catch (error) {
    console.error(error);
  }
}
\`\`\`

### Key Rules
1. \`await\` can only be used inside \`async\` functions
2. Always wrap \`await\` in try/catch
3. Use \`Promise.all()\` to run multiple async operations in **parallel**`;
  }

  return `## ${message.split("?")[0].replace(/^(what|how|why|explain)\s+/i, "").trim() || "Developer Concept"}

Great question! As your AI mentor, let me break this down clearly.

### The Core Idea
This is a fundamental concept that real-world developers use daily. Understanding it will help you write better, more maintainable code.

### How It Works
The concept involves understanding how code executes in your runtime environment and how different components interact with each other.

### Real-World Application
\`\`\`javascript
// Example of the concept in practice
function example() {
  // Implementation follows best practices
  return 'result';
}
\`\`\`

### Key Takeaways
1. **Understand the fundamentals** before moving to advanced patterns
2. **Practice with small examples** before applying to larger projects
3. **Read the documentation** — it's the most reliable source
4. **Build something real** — that's how concepts become knowledge

### What to Learn Next
- Study the official documentation
- Look at open source projects that use this pattern
- Build a small project implementing this concept

Feel free to paste your code or ask a more specific question!`;
}

function generateDebugResponse(error: string, code: string): string {
  const lower = error.toLowerCase();

  let response = `## 🔍 Debug Analysis\n\n`;

  if (lower.includes("cannot read") || lower.includes("undefined") || lower.includes("null")) {
    response += `### Error Type: Null/Undefined Reference\n\n`;
    response += `**Root Cause**: You're trying to access a property on \`null\` or \`undefined\`.\n\n`;
    response += `### Why This Happens\n`;
    response += `\`\`\`javascript\n// This crashes if data is undefined/null:\nconst name = data.user.name; // TypeError!\n\n// The fix: Check before accessing\nconst name = data?.user?.name ?? 'Unknown';\n\`\`\`\n\n`;
    response += `### How to Fix\n`;
    response += `1. **Optional chaining**: Use \`?.\` operator: \`obj?.prop?.nested\`\n`;
    response += `2. **Nullish coalescing**: Use \`??\` for defaults: \`value ?? 'default'\`\n`;
    response += `3. **Guard clauses**: Check values before using them\n`;
    response += `4. **Type checking**: Use TypeScript to catch these at compile time\n\n`;
    response += `### Prevention\n`;
    response += `\`\`\`javascript\n// Always validate API responses\nif (!data || !data.user) {\n  console.error('Invalid response format');\n  return;\n}\n\`\`\``;
  } else if (lower.includes("cors")) {
    response += `### Error Type: CORS (Cross-Origin Resource Sharing)\n\n`;
    response += `**Root Cause**: Your browser blocked the request because the server didn't allow it.\n\n`;
    response += `### Understanding CORS\n`;
    response += `\`\`\`\nFrontend (localhost:3000) → Request → Backend (localhost:8080)\n                         ← BLOCKED by browser (different origin!)\n\`\`\`\n\n`;
    response += `### The Fix (Server Side)\n`;
    response += `\`\`\`javascript\n// Express.js - Add CORS middleware\nconst cors = require('cors');\napp.use(cors({\n  origin: 'http://localhost:3000',\n  credentials: true\n}));\n\`\`\`\n\n`;
    response += `### Important: CORS is Browser-Only\n`;
    response += `CORS is enforced by browsers, not servers. API testing tools like Postman/curl don't have this restriction.`;
  } else if (lower.includes("404")) {
    response += `### Error Type: 404 Not Found\n\n`;
    response += `**Root Cause**: The URL or resource doesn't exist on the server.\n\n`;
    response += `### Debugging Steps\n`;
    response += `1. **Check the URL** — typo in the endpoint path?\n`;
    response += `2. **Check the method** — GET vs POST vs PUT?\n`;
    response += `3. **Check the server** — is it running?\n`;
    response += `4. **Check routing** — is the route registered?\n\n`;
    response += `\`\`\`javascript\n// Common mistake: Route not registered\napp.get('/users', handler);    // ✅ Registered\n// But you're calling: /user   // ❌ 404!\n\`\`\``;
  } else if (lower.includes("500") || lower.includes("internal server")) {
    response += `### Error Type: 500 Internal Server Error\n\n`;
    response += `**Root Cause**: Something crashed on the server side.\n\n`;
    response += `### How to Debug\n`;
    response += `1. **Check server logs** — the real error is there, not in the browser\n`;
    response += `2. **Add try/catch** around your route handlers\n`;
    response += `3. **Check database connections** — are they still alive?\n\n`;
    response += `\`\`\`javascript\n// Wrap routes in error handling\napp.get('/data', async (req, res) => {\n  try {\n    const result = await db.query();\n    res.json(result);\n  } catch (error) {\n    console.error('Route error:', error); // Check server logs\n    res.status(500).json({ error: 'Internal server error' });\n  }\n});\n\`\`\``;
  } else {
    response += `### Error: \`${error.slice(0, 100)}\`\n\n`;
    response += `### Analysis\n`;
    response += `Let me walk through what's happening and how to resolve it.\n\n`;
    response += `### Debugging Steps\n`;
    response += `1. **Read the error message carefully** — it usually tells you exactly what's wrong\n`;
    response += `2. **Check the stack trace** — find the line number where it fails\n`;
    response += `3. **Add console.log** before the error line to inspect variable values\n`;
    response += `4. **Search the error message** — it's likely a known issue with a documented solution\n\n`;
    response += `### General Fix Pattern\n`;
    response += `\`\`\`javascript\n// Add debugging output\nconsole.log('Variable value:', myVariable);\nconsole.log('Type:', typeof myVariable);\n\n// Then add proper error handling\ntry {\n  // Your code here\n} catch (error) {\n  console.error('Caught error:', error.message);\n  // Handle gracefully\n}\n\`\`\`\n\n`;
    response += `**Paste the full stack trace for more specific help!**`;
  }

  if (code.trim()) {
    response += `\n\n### Your Code Review\nLooking at the code you provided, focus on line numbers mentioned in the stack trace above.`;
  }

  return response;
}

function generateApiResponse(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("stripe")) {
    return `## Stripe API Integration Guide

### Overview
Stripe is a payment processing API. Here's the complete integration flow:

### Backend Setup
\`\`\`javascript
// Install: npm install stripe
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Create a payment intent
app.post('/create-payment-intent', async (req, res) => {
  const { amount } = req.body;
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount * 100, // Stripe uses cents!
    currency: 'usd',
  });
  res.json({ clientSecret: paymentIntent.client_secret });
});
\`\`\`

### Frontend Setup
\`\`\`javascript
// Install: npm install @stripe/stripe-js
import { loadStripe } from '@stripe/stripe-js';
const stripe = await loadStripe(process.env.STRIPE_PUBLISHABLE_KEY);

// Confirm payment
const { error } = await stripe.confirmCardPayment(clientSecret, {
  payment_method: { card: cardElement }
});
\`\`\`

### Security Rules
1. **Never expose your secret key** on the frontend
2. Use **Stripe's official SDK** — don't manually handle card data
3. Always **verify webhooks** with signature checking
4. Test with **Stripe test cards** before going live

### Test Cards
- Success: \`4242 4242 4242 4242\`
- Decline: \`4000 0000 0000 0002\``;
  }

  if (lower.includes("weather") || lower.includes("openweather")) {
    return `## Weather API Integration Guide

### Getting Started with OpenWeatherMap

**Step 1: Get API Key**
1. Sign up at openweathermap.org
2. Go to API keys section
3. Copy your key to \`.env\` file: \`WEATHER_API_KEY=your_key_here\`

**Step 2: Make Your First Request**
\`\`\`javascript
// GET /api/weather?city=London
app.get('/api/weather', async (req, res) => {
  const { city } = req.query;
  const url = \`https://api.openweathermap.org/data/2.5/weather\`;
  
  const response = await fetch(\`\${url}?q=\${city}&appid=\${process.env.WEATHER_API_KEY}&units=metric\`);
  
  if (!response.ok) throw new Error('City not found');
  
  const data = await response.json();
  res.json({
    city: data.name,
    temperature: data.main.temp,
    description: data.weather[0].description,
    humidity: data.main.humidity
  });
});
\`\`\`

**Step 3: Display in Frontend**
\`\`\`javascript
async function getWeather(city) {
  const response = await fetch(\`/api/weather?city=\${city}\`);
  const data = await response.json();
  
  document.getElementById('temp').textContent = \`\${data.temperature}°C\`;
  document.getElementById('desc').textContent = data.description;
}
\`\`\`

### Pro Tips
- Cache weather data to avoid hitting rate limits
- Handle the case where a city isn't found (404 response)
- Always proxy through your backend — never expose API keys in frontend code`;
  }

  return `## API Integration: Step-by-Step Guide

### The Standard API Integration Pattern

**Step 1: Understand the API**
- Read the API documentation
- Get your API key (never commit it to git!)
- Understand rate limits and pricing

**Step 2: Backend Setup (Proxy Layer)**
\`\`\`javascript
// Always proxy API calls through your backend
// This hides your API key from clients

app.get('/api/data', async (req, res) => {
  try {
    const response = await fetch('https://third-party-api.com/data', {
      headers: {
        'Authorization': \`Bearer \${process.env.API_KEY}\`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(\`API error: \${response.status}\`);
    }
    
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
\`\`\`

**Step 3: Frontend Consumption**
\`\`\`javascript
async function loadData() {
  setLoading(true);
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    setData(data);
  } catch (error) {
    setError('Failed to load data');
  } finally {
    setLoading(false);
  }
}
\`\`\`

**Step 4: Error Handling**
- 401 Unauthorized → Invalid API key
- 429 Too Many Requests → Rate limited, add delays
- 500 Server Error → API is down, implement retry logic

### Environment Variables
\`\`\`bash
# .env file (never commit this!)
API_KEY=your_secret_key_here

# .env.example (commit this as a template)
API_KEY=your_key_here
\`\`\`

What specific API are you trying to integrate?`;
}

function generateProjectResponse(message: string): string {
  const lower = message.toLowerCase();

  let projectType = "web app";
  if (lower.includes("weather")) projectType = "weather app";
  else if (lower.includes("todo") || lower.includes("task")) projectType = "todo app";
  else if (lower.includes("blog")) projectType = "blog";
  else if (lower.includes("chat")) projectType = "chat app";
  else if (lower.includes("e-commerce") || lower.includes("shop")) projectType = "e-commerce app";

  return `## Building a ${projectType.charAt(0).toUpperCase() + projectType.slice(1)}: Complete Guide

### Project Roadmap

**Phase 1: Planning** ⏱️ 1-2 hours
\`\`\`
✅ Define features (start minimal!)
✅ Choose tech stack
✅ Sketch wireframes
✅ Set up development environment
\`\`\`

**Phase 2: Setup** ⏱️ 30 minutes
\`\`\`bash
# Create project
npx create-react-app my-${projectType.replace(" ", "-")}
# OR
npm create vite@latest my-app -- --template react-ts

cd my-app
npm install
\`\`\`

**Phase 3: Core Features** ⏱️ 4-8 hours

Start with the most basic version that works:

\`\`\`javascript
// Step 1: Basic component structure
function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Step 2: Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      // Your API call here
      const result = await getAppData();
      setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Step 3: Render
  return (
    <div>
      {loading ? <p>Loading...</p> : <DataList items={data} />}
    </div>
  );
}
\`\`\`

**Phase 4: Polish** ⏱️ 2-4 hours
- Error states (what if something goes wrong?)
- Empty states (what if there's no data?)
- Loading states (user feedback while waiting)
- Responsive design (works on mobile?)

**Phase 5: Deploy** ⏱️ 30 minutes
\`\`\`bash
# Build for production
npm run build

# Deploy to Vercel (free!)
npx vercel
\`\`\`

### The Senior Developer Mindset
> "Make it work, make it right, make it fast — in that order."

1. **Get something working first** — ugly but functional
2. **Refactor** — clean up the code
3. **Optimize** — only if needed

What specific feature would you like to start with?`;
}

function generateRepoResponse(message: string, context: string): string {
  return `## Repository Structure Analysis

### How to Read a Codebase

When you encounter a new repository, follow this systematic approach:

**Step 1: Start at the Root**
\`\`\`
my-project/
├── README.md          ← Start here! Project overview
├── package.json       ← Dependencies and scripts
├── .env.example       ← Required environment variables
└── src/               ← Source code
\`\`\`

**Step 2: Find the Entry Point**
\`\`\`javascript
// Look for in package.json:
"scripts": {
  "start": "node src/index.js",  // Entry point: src/index.js
  "dev": "nodemon src/index.js"
}
\`\`\`

**Step 3: Common File Patterns**

| File/Folder | Purpose |
|-------------|---------|
| \`index.js\` / \`index.ts\` | Application entry point |
| \`app.js\` | Express app setup |
| \`routes/\` | API route handlers |
| \`models/\` | Database models |
| \`controllers/\` | Business logic |
| \`middleware/\` | Request/response middleware |
| \`utils/\` | Helper functions |
| \`config/\` | Configuration files |
| \`tests/\` | Test files |

**Step 4: Trace a Feature**
To understand how a feature works, follow the request:
\`\`\`
Request → Route → Middleware → Controller → Model → Database
         ↑ Start here in routes/ folder
\`\`\`

### Example: Understanding an Express + React App
\`\`\`
project/
├── client/                ← React frontend
│   ├── src/
│   │   ├── App.jsx        ← Root component
│   │   ├── components/    ← Reusable UI components
│   │   ├── pages/         ← Page components (routing)
│   │   ├── hooks/         ← Custom React hooks
│   │   └── api/           ← API call functions
├── server/                ← Node.js backend
│   ├── index.js           ← Server entry point
│   ├── routes/            ← API routes
│   │   ├── auth.js        ← /api/auth/* routes
│   │   └── users.js       ← /api/users/* routes
│   ├── models/            ← Database models
│   └── middleware/        ← Auth, logging, etc.
├── .env.example           ← Required env vars
└── README.md              ← Setup instructions
\`\`\`

### Pro Tip
Always run the project locally before reading code:
\`\`\`bash
# Clone and setup
git clone <repo-url>
cd project
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
\`\`\`

Paste a GitHub URL or describe the repo structure for a specific analysis!`;
}

function generateSystemDesignResponse(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("url shortener") || lower.includes("bit.ly")) {
    return `## System Design: URL Shortener

### Requirements
- Shorten long URLs to ~7 character codes
- Redirect short URLs to original
- Handle billions of URLs
- Low latency reads

### High-Level Architecture
\`\`\`
Client → Load Balancer → API Servers → Cache (Redis) → Database (PostgreSQL)
                                    ↘ CDN for static assets
\`\`\`

### Core Components

**1. URL Encoding**
\`\`\`javascript
// Generate short code using Base62 encoding
function generateCode() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({length: 7}, () => chars[Math.floor(Math.random() * 62)]).join('');
}
\`\`\`

**2. Database Schema**
\`\`\`sql
CREATE TABLE urls (
  id BIGSERIAL PRIMARY KEY,
  short_code VARCHAR(10) UNIQUE NOT NULL,
  original_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  click_count BIGINT DEFAULT 0
);
CREATE INDEX idx_short_code ON urls(short_code);
\`\`\`

**3. Read Path (Fast)**
\`\`\`
Request → Check Redis Cache → Cache Hit? Return URL
                            → Cache Miss? Query DB → Cache result → Return URL
\`\`\`

### Scaling Strategy
- **Read-heavy** — Use Redis cache with 24h TTL
- **Horizontal scaling** — Add more API servers behind load balancer
- **Database** — Read replicas for high traffic
- **CDN** — Cache redirect responses

### Numbers to Know
- 100M URLs created/day
- 10:1 read:write ratio (1B reads/day)
- 99.9% uptime = 8.7 hours downtime/year`;
  }

  return `## System Design Fundamentals

### The Core Components Every System Needs

\`\`\`
                     ┌─────────────┐
                     │   Clients   │
                     └──────┬──────┘
                            │
                     ┌──────▼──────┐
                     │ Load Balancer│
                     └──────┬──────┘
                    ┌───────┴───────┐
             ┌──────▼──────┐ ┌──────▼──────┐
             │  API Server  │ │  API Server  │
             └──────┬───────┘ └──────┬───────┘
                    └────────┬────────┘
                    ┌────────▼────────┐
                    │   Cache (Redis)  │
                    └────────┬─────────┘
                    ┌────────▼─────────┐
                    │   Database (SQL)  │
                    └──────────────────┘
\`\`\`

### Key Design Decisions

**1. SQL vs NoSQL**
| Scenario | Choose |
|----------|--------|
| Structured data, ACID needed | PostgreSQL |
| Flexible schema, huge scale | MongoDB |
| Key-value, caching | Redis |
| Analytics, time-series | ClickHouse |

**2. Caching Strategy**
\`\`\`javascript
// Cache-aside pattern
async function getData(key) {
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  
  const data = await db.query(key);
  await redis.setex(key, 3600, JSON.stringify(data)); // 1 hour TTL
  return data;
}
\`\`\`

**3. Scalability Patterns**
- **Horizontal scaling**: Add more servers (stateless apps)
- **Vertical scaling**: Bigger server (has limits)
- **Sharding**: Split database by user ID
- **Read replicas**: Multiple databases for read queries

### The Interview Framework
1. **Clarify requirements** — functional & non-functional
2. **Estimate scale** — users, data volume, requests/sec
3. **Design the API** — what endpoints are needed?
4. **Design the data model** — what tables/documents?
5. **High-level design** — draw the components
6. **Deep dive** — focus on the bottleneck

What specific system would you like to design?`;
}

function generateErrorSimulatorResponse(message: string): string {
  return `## Error Simulator

I can simulate real developer errors to help you learn! 

### Available Error Scenarios

1. **CORS Error** — Frontend can't talk to backend
2. **Rate Limit Error** — Too many API calls  
3. **Authentication Error** — Invalid/expired tokens
4. **Environment Variable Error** — Missing config
5. **Network Timeout** — Slow/unreachable server

Use the **Error Simulator** panel in the sidebar to experience these errors interactively!

### Quick CORS Example
\`\`\`
Access to fetch at 'http://api.example.com' from origin 
'http://localhost:3000' has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present.
\`\`\`

**Fix**: Add CORS headers on your server — the browser enforces this, not the server.`;
}

function detectLanguage(code: string): string {
  if (code.includes("import React") || code.includes("useState") || code.includes("jsx")) return "React/JSX";
  if (code.includes("def ") || code.includes("import ") && code.includes(":")) return "Python";
  if (code.includes("func ") && code.includes("fmt.")) return "Go";
  if (code.includes("public class") || code.includes("System.out")) return "Java";
  if (code.includes("fn ") && code.includes("let mut")) return "Rust";
  if (code.includes("interface ") || code.includes(": string") || code.includes(": number")) return "TypeScript";
  return "JavaScript";
}
