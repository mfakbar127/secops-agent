export type Primitive = string | number | boolean | null;
export type JsonValue = Primitive | JsonValue[] | { [key: string]: JsonValue };

export type ToolName =
  | "Read"
  | "Write"
  | "Edit"
  | "Bash"
  | "Monitor"
  | "Glob"
  | "Grep"
  | "WebSearch"
  | "WebFetch"
  | "AskUserQuestion"
  | "Agent";

export type AgentConfig = {
  description: string;
  system?: string;
  model?: string;
  tools?: string[];
  disallowedTools?: string[];
  mcp?: string[];
  maxTurns?: number;
  permissionMode?: "default" | "acceptEdits" | "plan" | "dontAsk" | "auto";
};

export type AgentsFile = {
  agents: Record<string, AgentConfig>;
};

export type WorkflowConfig = {
  description?: string;
  steps: string[];
};

export type WorkflowsFile = {
  workflows: Record<string, WorkflowConfig>;
};

export type McpStdioServerConfig = {
  type?: "stdio";
  command: string;
  args?: string[];
  env?: Record<string, string>;
};

export type McpSseServerConfig = {
  type: "sse";
  url: string;
  headers?: Record<string, string>;
};

export type McpHttpServerConfig = {
  type: "http";
  url: string;
  headers?: Record<string, string>;
};

export type McpServerConfig = McpStdioServerConfig | McpSseServerConfig | McpHttpServerConfig;

export type McpFile = {
  mcpServers: Record<string, McpServerConfig>;
};

export type LoadedConfig = {
  configPath: string;
  agents: AgentsFile;
  workflows: WorkflowsFile;
  mcp: McpFile;
};

export type ValidationIssue = {
  file: string;
  message: string;
};

export type ValidationResult = {
  ok: boolean;
  issues: ValidationIssue[];
};

export type AgentRunResult = {
  agent: string;
  output: string;
  sessionId?: string;
  turns?: number;
  costUsd?: number;
};

export type WorkflowStepResult = AgentRunResult & {
  step: number;
};

export type WorkflowRunResult = {
  workflow: string;
  input: string;
  steps: WorkflowStepResult[];
  output: string;
};
