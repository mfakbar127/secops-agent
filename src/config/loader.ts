import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { config as loadDotenv } from "dotenv";
import { parse as parseYaml } from "yaml";
import type { LoadedConfig } from "../types/index.js";
import { SecopsAgentError } from "../utils.js";
import { interpolateEnv } from "./interpolate.js";
import { assertValidConfig } from "./validator.js";

export async function loadConfig(configPath: string): Promise<LoadedConfig> {
  const resolvedPath = path.resolve(configPath);
  loadEnv(resolvedPath);

  const [agentsRaw, workflowsRaw, mcpRaw] = await Promise.all([
    readRequiredFile(path.join(resolvedPath, "agents.yaml")),
    readRequiredFile(path.join(resolvedPath, "workflows.yaml")),
    readRequiredFile(path.join(resolvedPath, "mcp.json")),
  ]);

  const interpolated = {
    agents: interpolateEnv(parseYamlFile(agentsRaw, "agents.yaml"), "agents.yaml"),
    workflows: interpolateEnv(parseYamlFile(workflowsRaw, "workflows.yaml"), "workflows.yaml"),
    mcp: interpolateEnv(parseJsonFile(mcpRaw, "mcp.json"), "mcp.json"),
  };

  assertValidConfig(interpolated);

  return {
    configPath: resolvedPath,
    agents: interpolated.agents,
    workflows: interpolated.workflows,
    mcp: interpolated.mcp,
  };
}

export function loadEnv(configPath: string): void {
  const envPath = path.join(configPath, ".env");
  if (existsSync(envPath)) loadDotenv({ path: envPath });
}

async function readRequiredFile(filePath: string): Promise<string> {
  try {
    return await readFile(filePath, "utf8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new SecopsAgentError(`Unable to read ${filePath}: ${message}`);
  }
}

function parseYamlFile(content: string, filename: string): unknown {
  try {
    return parseYaml(content);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new SecopsAgentError(`Invalid YAML in ${filename}: ${message}`);
  }
}

function parseJsonFile(content: string, filename: string): unknown {
  try {
    return JSON.parse(content) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new SecopsAgentError(`Invalid JSON in ${filename}: ${message}`);
  }
}
