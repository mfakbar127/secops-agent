import { runAgent } from "../agents/executor.js";
import { loadConfig } from "../config/loader.js";
import { readInput, type InputArgs } from "../input/read-input.js";
import { printJson } from "../output/json.js";
import { formatAgentResult } from "../output/terminal.js";

export async function agentRunCommand(args: {
  configPath: string;
  agentName: string;
  inputArgs: InputArgs;
  json: boolean;
}): Promise<void> {
  const config = await loadConfig(args.configPath);
  const input = await readInput(args.inputArgs);
  const result = await runAgent({ config, agentName: args.agentName, input });

  if (args.json) printJson(result);
  else console.log(formatAgentResult(result));
}
