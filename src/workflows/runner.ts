import type { AgentExecutor } from "../agents/executor.js";
import { runAgent } from "../agents/executor.js";
import type { LoadedConfig, WorkflowRunResult } from "../types/index.js";
import { SecopsAgentError } from "../utils.js";

export async function runWorkflow(args: {
  config: LoadedConfig;
  workflowName: string;
  input: string;
  executeAgent?: AgentExecutor;
}): Promise<WorkflowRunResult> {
  const workflow = args.config.workflows.workflows[args.workflowName];
  if (!workflow) throw new SecopsAgentError(`Unknown workflow '${args.workflowName}'.`, 2);

  const executeAgent = args.executeAgent ?? runAgent;
  const steps = [];
  let accumulatedInput = args.input;

  for (const [index, agentName] of workflow.steps.entries()) {
    const result = await executeAgent({
      config: args.config,
      agentName,
      input: buildStepInput(args.input, steps, accumulatedInput),
    });
    const stepResult = { ...result, step: index + 1 };
    steps.push(stepResult);
    accumulatedInput = result.output;
  }

  return {
    workflow: args.workflowName,
    input: args.input,
    steps,
    output: steps.at(-1)?.output ?? "",
  };
}

function buildStepInput(
  originalInput: string,
  previousSteps: Array<{ agent: string; output: string; step: number }>,
  currentInput: string,
): string {
  if (previousSteps.length === 0) return originalInput;

  return JSON.stringify(
    {
      input: originalInput,
      previousSteps: previousSteps.map((step) => ({
        step: step.step,
        agent: step.agent,
        output: step.output,
      })),
      latestOutput: currentInput,
    },
    null,
    2,
  );
}
