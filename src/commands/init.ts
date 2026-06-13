import { existsSync } from "node:fs";
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pc from "picocolors";
import { SecopsAgentError } from "../utils.js";

const TEMPLATE_FILES = ["agents.yaml", "workflows.yaml", "mcp.json"] as const;

export async function initCommand(configPath: string, force: boolean): Promise<void> {
  const targetDir = path.resolve(configPath);
  await mkdir(targetDir, { recursive: true });

  const templateDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../templates");
  const fallbackTemplateDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../templates");
  const sourceDir = existsSync(templateDir) ? templateDir : fallbackTemplateDir;

  for (const file of TEMPLATE_FILES) {
    const target = path.join(targetDir, file);
    if (existsSync(target) && !force) {
      throw new SecopsAgentError(`${target} already exists. Use --force to overwrite.`);
    }
    await copyFile(path.join(sourceDir, file), target);
  }

  console.log(pc.green(`Created secops-agent config in ${targetDir}`));
}
