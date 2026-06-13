import type { McpFile, McpServerConfig } from "../types/index.js";

export function selectMcpServers(mcp: McpFile, names: string[] | undefined): Record<string, McpServerConfig> {
  if (!names || names.length === 0) return {};

  const selected: Record<string, McpServerConfig> = {};
  for (const name of names) {
    const server = mcp.mcpServers[name];
    if (server) selected[name] = server;
  }
  return selected;
}

export function listMcpServers(mcp: McpFile): Array<{ name: string; type: string; target: string }> {
  return Object.entries(mcp.mcpServers).map(([name, server]) => ({
    name,
    type: server.type ?? "stdio",
    target: server.type === "http" || server.type === "sse" ? server.url : server.command,
  }));
}
