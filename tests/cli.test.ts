import { execFile } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const exec = promisify(execFile);

describe("CLI", () => {
  it("initializes and validates a config directory", async () => {
    const dir = await mkdtemp(join(tmpdir(), "secops-agent-cli-"));
    await exec("npx", ["tsx", "src/cli.ts", "init", "--configPath", dir]);
    const { stdout } = await exec("npx", ["tsx", "src/cli.ts", "validate", "--configPath", dir]);
    expect(stdout).toContain("Configuration is valid");
  });
});
