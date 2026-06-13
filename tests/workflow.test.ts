import { describe, expect, it } from "vitest";
import { runWorkflow } from "../src/index.js";
import type { AgentExecutor } from "../src/agents/executor.js";
import type { LoadedConfig } from "../src/types/index.js";

const config: LoadedConfig = {
  configPath: "/tmp/secops-agent-test",
  agents: {
    agents: {
      l1: { description: "L1" },
      l2: { description: "L2" },
    },
  },
  workflows: {
    workflows: {
      triage: { steps: ["l1", "l2"] },
    },
  },
  mcp: { mcpServers: {} },
};

describe("workflow runner", () => {
  it("runs steps sequentially and accumulates context", async () => {
    const seen: Array<{ agentName: string; input: string }> = [];
    const executeAgent: AgentExecutor = async ({ agentName, input }) => {
      seen.push({ agentName, input });
      return { agent: agentName, output: `${agentName}-output` };
    };
    const result = await runWorkflow({
      config,
      workflowName: "triage",
      input: "alert",
      executeAgent,
    });

    expect(seen.map((step) => step.agentName)).toEqual(["l1", "l2"]);
    expect(seen[0]?.input).toBe("alert");
    expect(seen[1]?.input).toContain("l1-output");
    expect(result.output).toBe("l2-output");
  });
});
