import { loadConfig } from "../config/loader.js";
import { readInput, type InputArgs } from "../input/read-input.js";
import { printJson } from "../output/json.js";
import { formatWorkflowResult } from "../output/terminal.js";
import { runWorkflow } from "../workflows/runner.js";

export async function workflowRunCommand(args: {
  configPath: string;
  workflowName: string;
  inputArgs: InputArgs;
  json: boolean;
}): Promise<void> {
  const config = await loadConfig(args.configPath);
  const input = await readInput(args.inputArgs);
  const result = await runWorkflow({ config, workflowName: args.workflowName, input });

  if (args.json) printJson(result);
  else console.log(formatWorkflowResult(result));
}
