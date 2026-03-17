export type AgentType =
  | "code_explainer"
  | "debugger"
  | "api_mentor"
  | "project_builder"
  | "repo_explainer"
  | "system_design"
  | "error_simulator"
  | "auto";

export interface AgentInfo {
  type: AgentType;
  name: string;
  description: string;
  color: string;
}

export const AGENT_INFO: Record<Exclude<AgentType, "auto">, AgentInfo> = {
  code_explainer: {
    type: "code_explainer",
    name: "Code Explainer",
    description: "Explains code logic, patterns, and best practices",
    color: "#569cd6",
  },
  debugger: {
    type: "debugger",
    name: "Debugging Agent",
    description: "Analyzes errors and provides debugging guidance",
    color: "#f44747",
  },
  api_mentor: {
    type: "api_mentor",
    name: "API Integration Mentor",
    description: "Teaches API integration step-by-step",
    color: "#4ec9b0",
  },
  project_builder: {
    type: "project_builder",
    name: "Project Builder",
    description: "Guides building projects from scratch",
    color: "#c586c0",
  },
  repo_explainer: {
    type: "repo_explainer",
    name: "Repo Explainer",
    description: "Explains GitHub repo structure and architecture",
    color: "#ce9178",
  },
  system_design: {
    type: "system_design",
    name: "System Design Mentor",
    description: "Explains system design and architecture patterns",
    color: "#dcdcaa",
  },
  error_simulator: {
    type: "error_simulator",
    name: "Error Simulator",
    description: "Simulates real dev errors and teaches solutions",
    color: "#d7ba7d",
  },
};

export function detectIntent(message: string, context?: string): Exclude<AgentType, "auto"> {
  const text = (message + " " + (context || "")).toLowerCase();

  // Debugging patterns
  if (
    text.includes("error") ||
    text.includes("exception") ||
    text.includes("bug") ||
    text.includes("crash") ||
    text.includes("traceback") ||
    text.includes("stack trace") ||
    text.includes("typeerror") ||
    text.includes("syntaxerror") ||
    text.includes("referenceerror") ||
    text.includes("undefined") ||
    text.includes("null") ||
    text.includes("cannot read") ||
    text.includes("failed to") ||
    text.includes("fix this")
  ) {
    return "debugger";
  }

  // API patterns
  if (
    text.includes("api") ||
    text.includes("integrate") ||
    text.includes("integration") ||
    text.includes("endpoint") ||
    text.includes("http") ||
    text.includes("fetch") ||
    text.includes("axios") ||
    text.includes("rest") ||
    text.includes("webhook") ||
    text.includes("authentication") ||
    text.includes("oauth") ||
    text.includes("jwt") ||
    text.includes("stripe") ||
    text.includes("twilio") ||
    text.includes("sendgrid")
  ) {
    return "api_mentor";
  }

  // System design patterns
  if (
    text.includes("architecture") ||
    text.includes("system design") ||
    text.includes("scale") ||
    text.includes("microservice") ||
    text.includes("database design") ||
    text.includes("design pattern") ||
    text.includes("distributed") ||
    text.includes("load balanc") ||
    text.includes("cache") ||
    text.includes("redis") ||
    text.includes("message queue") ||
    text.includes("kafka")
  ) {
    return "system_design";
  }

  // Project building patterns
  if (
    text.includes("build") ||
    text.includes("create") ||
    text.includes("make") ||
    text.includes("develop") ||
    text.includes("start") ||
    text.includes("project") ||
    text.includes("app") ||
    text.includes("website") ||
    text.includes("step by step") ||
    text.includes("how to begin") ||
    text.includes("getting started")
  ) {
    return "project_builder";
  }

  // Repo explainer patterns
  if (
    text.includes("github") ||
    text.includes("repository") ||
    text.includes("repo") ||
    text.includes("folder structure") ||
    text.includes("codebase") ||
    text.includes("open source") ||
    text.includes("clone")
  ) {
    return "repo_explainer";
  }

  // Code explanation patterns
  if (
    text.includes("explain") ||
    text.includes("what does") ||
    text.includes("how does") ||
    text.includes("understand") ||
    text.includes("what is") ||
    text.includes("why does") ||
    text.includes("function") ||
    text.includes("class") ||
    text.includes("component") ||
    text.includes("hook") ||
    text.includes("async") ||
    text.includes("promise") ||
    text.includes("callback")
  ) {
    return "code_explainer";
  }

  // Default to code explainer
  return "code_explainer";
}
