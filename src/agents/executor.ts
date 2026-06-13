import { query, type Options } from "@anthropic-ai/claude-agent-sdk";
import { DEFAULT_ALLOWED_TOOLS, DEFAULT_MAX_TURNS, DEFAULT_MODEL } from "../config/defaults.js";
import type { AgentConfig, AgentRunResult, LoadedConfig } from "../types/index.js";
import { SecopsAgentError } from "../utils.js";
import { selectMcpServers } from "../mcp/loader.js";

export type AgentExecutor = (args: {
  config: LoadedConfig;
  agentName: string;
  input: string;
}) => Promise<AgentRunResult>;

export const runAgent: AgentExecutor = async ({ config, agentName, input }) => {
  const agent = config.agents.agents[agentName];
  if (!agent) {
    throw new SecopsAgentError(`Unknown agent '${agentName}'.`, 2);
  }

  const prompt = buildAgentPrompt(agentName, agent, input);
  let output = "";
  let sessionId: string | undefined;
  let turns: number | undefined;
  let costUsd: number | undefined;

  const options: Options = {
    cwd: config.configPath,
    model: agent.model ?? DEFAULT_MODEL,
    maxTurns: agent.maxTurns ?? DEFAULT_MAX_TURNS,
    allowedTools: agent.tools ?? DEFAULT_ALLOWED_TOOLS,
    ...(agent.disallowedTools ? { disallowedTools: agent.disallowedTools } : {}),
    mcpServers: selectMcpServers(config.mcp, agent.mcp),
    strictMcpConfig: true,
    permissionMode: agent.permissionMode ?? "dontAsk",
    settingSources: [],
    systemPrompt: {
      type: "preset",
      preset: "claude_code",
      append: agent.system ?? agent.description,
    },
  };

  for await (const message of query({
    prompt,
    options,
  })) {
    if (message.type === "system" && message.subtype === "init") {
      sessionId = message.session_id;
    }
    if (message.type === "result" && message.subtype === "success") {
      output = message.result;
      turns = message.num_turns;
      costUsd = message.total_cost_usd;
    }
  }

  if (!output) {
    throw new SecopsAgentError(`Agent '${agentName}' completed without a result.`);
  }

  return {
    agent: agentName,
    output,
    ...(sessionId === undefined ? {} : { sessionId }),
    ...(turns === undefined ? {} : { turns }),
    ...(costUsd === undefined ? {} : { costUsd }),
  };
};

export function buildAgentPrompt(agentName: string, agent: AgentConfig, input: string): string {
  return [
    `You are running the SecOps agent '${agentName}'.`,
    `Agent description: ${agent.description}`,
    "",
    "Analyze the provided security context. Be clear about evidence, uncertainty, and recommended next steps.",
    "",
    "Input:",
    input,
  ].join("\n");
}
