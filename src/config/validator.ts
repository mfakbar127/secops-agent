import type {
  AgentConfig,
  AgentsFile,
  McpFile,
  McpServerConfig,
  ValidationIssue,
  ValidationResult,
  WorkflowConfig,
  WorkflowsFile,
} from "../types/index.js";
import { isRecord } from "../utils.js";
import { KNOWN_TOOLS } from "./defaults.js";

export function validateConfig(args: {
  agents: unknown;
  workflows: unknown;
  mcp: unknown;
}): ValidationResult {
  const issues: ValidationIssue[] = [];

  const agents = validateAgentsFile(args.agents, issues);
  const workflows = validateWorkflowsFile(args.workflows, issues);
  const mcp = validateMcpFile(args.mcp, issues);

  if (agents && workflows) {
    for (const [workflowName, workflow] of Object.entries(workflows.workflows)) {
      for (const step of workflow.steps) {
        if (!Object.hasOwn(agents.agents, step)) {
          issues.push({
            file: "workflows.yaml",
            message: `Workflow '${workflowName}' references unknown agent '${step}'.`,
          });
        }
      }
    }
  }

  if (agents && mcp) {
    for (const [agentName, agent] of Object.entries(agents.agents)) {
      for (const serverName of agent.mcp ?? []) {
        if (!Object.hasOwn(mcp.mcpServers, serverName)) {
          issues.push({
            file: "agents.yaml",
            message: `Agent '${agentName}' references unknown MCP server '${serverName}'.`,
          });
        }
      }
    }
  }

  return { ok: issues.length === 0, issues };
}

export function assertValidConfig(args: {
  agents: unknown;
  workflows: unknown;
  mcp: unknown;
}): asserts args is { agents: AgentsFile; workflows: WorkflowsFile; mcp: McpFile } {
  const result = validateConfig(args);
  if (!result.ok) {
    const details = result.issues.map((issue) => `${issue.file}: ${issue.message}`).join("\n");
    throw new Error(`Invalid configuration:\n${details}`);
  }
}

function validateAgentsFile(value: unknown, issues: ValidationIssue[]): AgentsFile | undefined {
  if (!isRecord(value) || !isRecord(value.agents)) {
    issues.push({ file: "agents.yaml", message: "Expected top-level 'agents' object." });
    return undefined;
  }

  const agents: Record<string, AgentConfig> = {};
  for (const [name, agentValue] of Object.entries(value.agents)) {
    const agent = validateAgent(name, agentValue, issues);
    if (agent) agents[name] = agent;
  }

  if (Object.keys(agents).length === 0) {
    issues.push({ file: "agents.yaml", message: "At least one agent is required." });
  }

  return { agents };
}

function validateAgent(
  name: string,
  value: unknown,
  issues: ValidationIssue[],
): AgentConfig | undefined {
  if (!isRecord(value)) {
    issues.push({ file: "agents.yaml", message: `Agent '${name}' must be an object.` });
    return undefined;
  }

  if (typeof value.description !== "string" || value.description.trim() === "") {
    issues.push({ file: "agents.yaml", message: `Agent '${name}' requires a description.` });
  }

  const agent: AgentConfig = {
    description: typeof value.description === "string" ? value.description : "",
  };

  if (value.system !== undefined) {
    if (typeof value.system !== "string") {
      issues.push({ file: "agents.yaml", message: `Agent '${name}' system must be a string.` });
    } else {
      agent.system = value.system;
    }
  }

  if (value.model !== undefined) {
    if (typeof value.model !== "string" || value.model.trim() === "") {
      issues.push({ file: "agents.yaml", message: `Agent '${name}' model must be a string.` });
    } else {
      agent.model = value.model;
    }
  }

  if (value.maxTurns !== undefined) {
    const maxTurns = value.maxTurns;
    if (typeof maxTurns !== "number" || !Number.isInteger(maxTurns) || maxTurns <= 0) {
      issues.push({ file: "agents.yaml", message: `Agent '${name}' maxTurns must be a positive integer.` });
    } else {
      agent.maxTurns = maxTurns;
    }
  }

  for (const field of ["tools", "disallowedTools", "mcp"] as const) {
    if (value[field] !== undefined) {
      if (!Array.isArray(value[field]) || !value[field].every((item) => typeof item === "string")) {
        issues.push({ file: "agents.yaml", message: `Agent '${name}' ${field} must be a string array.` });
      } else {
        agent[field] = value[field];
      }
    }
  }

  for (const toolName of agent.tools ?? []) {
    const baseTool = toolName.split("(")[0];
    if (baseTool && !KNOWN_TOOLS.has(baseTool) && !toolName.startsWith("mcp__")) {
      issues.push({ file: "agents.yaml", message: `Agent '${name}' uses unknown tool '${toolName}'.` });
    }
  }

  if (value.permissionMode !== undefined) {
    if (
      value.permissionMode !== "default" &&
      value.permissionMode !== "acceptEdits" &&
      value.permissionMode !== "plan" &&
      value.permissionMode !== "dontAsk" &&
      value.permissionMode !== "auto"
    ) {
      issues.push({ file: "agents.yaml", message: `Agent '${name}' has unsupported permissionMode.` });
    } else {
      agent.permissionMode = value.permissionMode;
    }
  }

  return agent;
}

function validateWorkflowsFile(value: unknown, issues: ValidationIssue[]): WorkflowsFile | undefined {
  if (!isRecord(value) || !isRecord(value.workflows)) {
    issues.push({ file: "workflows.yaml", message: "Expected top-level 'workflows' object." });
    return undefined;
  }

  const workflows: Record<string, WorkflowConfig> = {};
  for (const [name, workflowValue] of Object.entries(value.workflows)) {
    if (!isRecord(workflowValue)) {
      issues.push({ file: "workflows.yaml", message: `Workflow '${name}' must be an object.` });
      continue;
    }
    if (!Array.isArray(workflowValue.steps) || !workflowValue.steps.every((s) => typeof s === "string")) {
      issues.push({ file: "workflows.yaml", message: `Workflow '${name}' requires string-array steps.` });
      continue;
    }
    workflows[name] = {
      ...(typeof workflowValue.description === "string" ? { description: workflowValue.description } : {}),
      steps: workflowValue.steps,
    };
  }

  return { workflows };
}

function validateMcpFile(value: unknown, issues: ValidationIssue[]): McpFile | undefined {
  if (!isRecord(value)) {
    issues.push({ file: "mcp.json", message: "Expected JSON object." });
    return undefined;
  }

  if (value.mcpServers === undefined) {
    return { mcpServers: {} };
  }

  if (!isRecord(value.mcpServers)) {
    issues.push({ file: "mcp.json", message: "Expected 'mcpServers' object." });
    return undefined;
  }

  const mcpServers: Record<string, McpServerConfig> = {};
  for (const [name, serverValue] of Object.entries(value.mcpServers)) {
    const server = validateMcpServer(name, serverValue, issues);
    if (server) mcpServers[name] = server;
  }

  return { mcpServers };
}

function validateMcpServer(
  name: string,
  value: unknown,
  issues: ValidationIssue[],
): McpServerConfig | undefined {
  if (!isRecord(value)) {
    issues.push({ file: "mcp.json", message: `MCP server '${name}' must be an object.` });
    return undefined;
  }

  const type = value.type ?? "stdio";
  if (type === "stdio") {
    if (typeof value.command !== "string" || value.command.trim() === "") {
      issues.push({ file: "mcp.json", message: `MCP stdio server '${name}' requires command.` });
      return undefined;
    }
    const args = stringArray(value.args);
    const env = stringRecord(value.env);
    return {
      type: "stdio",
      command: value.command,
      ...(args ? { args } : {}),
      ...(env ? { env } : {}),
    };
  }

  if (type === "sse" || type === "http") {
    if (typeof value.url !== "string" || value.url.trim() === "") {
      issues.push({ file: "mcp.json", message: `MCP ${type} server '${name}' requires url.` });
      return undefined;
    }
    const headers = stringRecord(value.headers);
    if (type === "sse") {
      return {
        type,
        url: value.url,
        ...(headers ? { headers } : {}),
      };
    }

    return {
      type,
      url: value.url,
      ...(headers ? { headers } : {}),
    };
  }

  issues.push({ file: "mcp.json", message: `MCP server '${name}' has unsupported type '${String(type)}'.` });
  return undefined;
}

function stringArray(value: unknown): string[] | undefined {
  return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : undefined;
}

function stringRecord(value: unknown): Record<string, string> | undefined {
  return isRecord(value) && Object.values(value).every((item) => typeof item === "string")
    ? (value as Record<string, string>)
    : undefined;
}
