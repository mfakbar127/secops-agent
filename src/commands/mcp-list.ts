import { loadConfig } from "../config/loader.js";
import { listMcpServers } from "../mcp/loader.js";
import { printJson } from "../output/json.js";
import { formatMcpList } from "../output/terminal.js";

export async function mcpListCommand(configPath: string, json: boolean): Promise<void> {
  const config = await loadConfig(configPath);
  const servers = listMcpServers(config.mcp);

  if (json) printJson({ mcpServers: servers });
  else console.log(formatMcpList(servers));
}
