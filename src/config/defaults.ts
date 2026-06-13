import type { ToolName } from "../types/index.js";

export const DEFAULT_MODEL = "claude-opus-4-8";
export const DEFAULT_MAX_TURNS = 5;

export const DEFAULT_ALLOWED_TOOLS: ToolName[] = [
  "Read",
  "Glob",
  "Grep",
  "WebSearch",
  "WebFetch",
];

export const KNOWN_TOOLS = new Set<string>([
  "Read",
  "Write",
  "Edit",
  "Bash",
  "Monitor",
  "Glob",
  "Grep",
  "WebSearch",
  "WebFetch",
  "AskUserQuestion",
  "Agent",
]);
