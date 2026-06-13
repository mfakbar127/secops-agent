import { loadConfig } from "../config/loader.js";
import { validateConfig } from "../config/validator.js";
import { printJson } from "../output/json.js";
import { formatValidation } from "../output/terminal.js";

export async function validateCommand(configPath: string, json: boolean): Promise<void> {
  const config = await loadConfig(configPath);
  const result = validateConfig({ agents: config.agents, workflows: config.workflows, mcp: config.mcp });

  if (json) printJson(result);
  else console.log(formatValidation(result));

  if (!result.ok) process.exitCode = 1;
}
