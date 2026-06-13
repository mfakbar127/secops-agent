#!/usr/bin/env node
import { defineCommand, runMain } from "citty";
import { agentRunCommand } from "./commands/agent-run.js";
import { initCommand } from "./commands/init.js";
import { mcpListCommand } from "./commands/mcp-list.js";
import { validateCommand } from "./commands/validate.js";
import { workflowRunCommand } from "./commands/workflow-run.js";
import { handleCliError } from "./output/errors.js";

function toInputArgs(input?: string, file?: string): { input?: string; file?: string } {
  return {
    ...(input === undefined ? {} : { input }),
    ...(file === undefined ? {} : { file }),
  };
}

const init = defineCommand({
  meta: { name: "init", description: "Create starter secops-agent configuration files." },
  args: {
    configPath: { type: "string", description: "Config directory.", default: process.cwd() },
    force: { type: "boolean", description: "Overwrite existing config files.", default: false },
  },
  async run({ args }) {
    await initCommand(args.configPath, Boolean(args.force)).catch(handleCliError);
  },
});

const validate = defineCommand({
  meta: { name: "validate", description: "Validate configuration files." },
  args: {
    configPath: { type: "string", description: "Config directory.", default: process.cwd() },
    json: { type: "boolean", description: "Print JSON output.", default: false },
  },
  async run({ args }) {
    await validateCommand(args.configPath, Boolean(args.json)).catch(handleCliError);
  },
});

const agentRun = defineCommand({
  meta: { name: "run", description: "Run a configured SecOps agent." },
  args: {
    agent: { type: "positional", description: "Agent name.", required: true },
    configPath: { type: "string", description: "Config directory.", default: process.cwd() },
    input: { type: "string", description: "Inline input." },
    file: { type: "string", description: "Input file." },
    json: { type: "boolean", description: "Print JSON output.", default: false },
  },
  async run({ args }) {
    await agentRunCommand({
      configPath: args.configPath,
      agentName: args.agent,
      inputArgs: toInputArgs(args.input, args.file),
      json: Boolean(args.json),
    }).catch(handleCliError);
  },
});

const workflowRun = defineCommand({
  meta: { name: "run", description: "Run a configured sequential workflow." },
  args: {
    workflow: { type: "positional", description: "Workflow name.", required: true },
    configPath: { type: "string", description: "Config directory.", default: process.cwd() },
    input: { type: "string", description: "Inline input." },
    file: { type: "string", description: "Input file." },
    json: { type: "boolean", description: "Print JSON output.", default: false },
  },
  async run({ args }) {
    await workflowRunCommand({
      configPath: args.configPath,
      workflowName: args.workflow,
      inputArgs: toInputArgs(args.input, args.file),
      json: Boolean(args.json),
    }).catch(handleCliError);
  },
});

const mcpList = defineCommand({
  meta: { name: "list", description: "List configured MCP servers." },
  args: {
    configPath: { type: "string", description: "Config directory.", default: process.cwd() },
    json: { type: "boolean", description: "Print JSON output.", default: false },
  },
  async run({ args }) {
    await mcpListCommand(args.configPath, Boolean(args.json)).catch(handleCliError);
  },
});

const main = defineCommand({
  meta: {
    name: "secops-agent",
    version: "0.1.0",
    description: "Run configurable SecOps agents and workflows with the Claude Agent SDK.",
  },
  subCommands: {
    init,
    validate,
    agent: defineCommand({
      meta: { name: "agent", description: "Work with configured agents." },
      subCommands: { run: agentRun },
    }),
    workflow: defineCommand({
      meta: { name: "workflow", description: "Work with configured workflows." },
      subCommands: { run: workflowRun },
    }),
    mcp: defineCommand({
      meta: { name: "mcp", description: "Work with MCP servers." },
      subCommands: { list: mcpList },
    }),
  },
});

process.on("SIGINT", () => process.exit(130));

void runMain(main);
