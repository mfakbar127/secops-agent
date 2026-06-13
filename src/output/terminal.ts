import pc from "picocolors";
import type { AgentRunResult, ValidationResult, WorkflowRunResult } from "../types/index.js";

export function formatValidation(result: ValidationResult): string {
  if (result.ok) return pc.green("Configuration is valid.");
  return [
    pc.red("Configuration is invalid:"),
    ...result.issues.map((issue) => `- ${pc.bold(issue.file)}: ${issue.message}`),
  ].join("\n");
}

export function formatAgentResult(result: AgentRunResult): string {
  const meta = [
    pc.bold(`Agent: ${result.agent}`),
    result.sessionId ? `Session: ${result.sessionId}` : undefined,
    result.turns !== undefined ? `Turns: ${result.turns}` : undefined,
    result.costUsd !== undefined ? `Cost: $${result.costUsd.toFixed(6)}` : undefined,
  ].filter(Boolean);

  return `${meta.join("  ")}\n\n${result.output}`;
}

export function formatWorkflowResult(result: WorkflowRunResult): string {
  const stepLines = result.steps.map((step) =>
    `${pc.bold(`${step.step}. ${step.agent}`)}${step.turns !== undefined ? ` (${step.turns} turns)` : ""}`,
  );
  return [pc.bold(`Workflow: ${result.workflow}`), "", ...stepLines, "", result.output].join("\n");
}

export function formatMcpList(servers: Array<{ name: string; type: string; target: string }>): string {
  if (servers.length === 0) return "No MCP servers configured.";
  return servers.map((server) => `${pc.bold(server.name)}  ${server.type}  ${server.target}`).join("\n");
}
